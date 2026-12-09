#!/usr/bin/env bash
set -euo pipefail

: "${KIT_REF:?Set KIT_REF to a workload with an optional managed volume}"
: "${VOLUME_PATH:?Set VOLUME_PATH to the path the kit declares}"
if [[ $VOLUME_PATH != /* ]]; then
  echo "Set VOLUME_PATH to an absolute path" >&2
  exit 1
fi

base_url=https://public-api.docker.com
if [[ -n ${SANDBOX_SOCKET:-} ]]; then
  base_url=http://localhost
  transport=(--noproxy '*' --unix-socket "$SANDBOX_SOCKET")
else
  : "${DOCKER_API_TOKEN:?Set DOCKER_API_TOKEN to your Sandboxes API token}"
  transport=(--header "Authorization: Bearer $DOCKER_API_TOKEN")
fi
base="$base_url/v0"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/volume-example.XXXXXXXX")
volume_id=
sandbox_id=

request() {
  curl --disable --silent --show-error --max-time 30 \
    "${transport[@]}" \
    --dump-header "$tmp/headers" --output "$tmp/body" --write-out '%{http_code}' \
    "$@"
}

wait_for_operation() {
  local path status operation remaining deadline=$((SECONDS + 120))
  path=$(awk 'tolower($1) == "location:" { sub(/\r$/, "", $2); print $2 }' "$tmp/headers")
  [[ $path =~ ^/v0/operations/[a-zA-Z0-9._:@-]+$ ]] || return 1
  while (( (remaining = deadline - SECONDS) > 0 )); do
    status=$(request "$base_url$path" --max-time "$((remaining < 30 ? remaining : 30))") || return
    [[ $status == 200 ]] || return 1
    operation=$(jq -er '.status' "$tmp/body") || return
    case "$operation" in
      succeeded) return 0 ;;
      running) sleep 1 ;;
      *) jq -c '{status, failure}' "$tmp/body" >&2; return 1 ;;
    esac
  done
  echo "Timed out waiting for $path" >&2
  return 1
}

delete_sandbox() {
  local status
  status=$(request --request DELETE "$base/sandboxes/$sandbox_id?force=true") || return
  case "$status" in
    204) ;;
    202) wait_for_operation || return ;;
    *) echo "Delete sandbox: HTTP $status" >&2; return 1 ;;
  esac
  sandbox_id=
}

cleanup() {
  local status=$? response
  if [[ -n $sandbox_id ]] && ! delete_sandbox; then
    echo "Could not confirm deletion of sandbox $sandbox_id" >&2
    status=1
  fi
  if [[ -n $volume_id ]]; then
    if ! response=$(request --request DELETE "$base/volumes/$volume_id") || [[ $response != 204 ]]; then
      echo "Could not confirm deletion of volume $volume_id" >&2
      status=1
    fi
  fi
  rm -rf "$tmp"
  exit "$status"
}
trap cleanup EXIT

status=$(request "$base/features")
if [[ $status != 200 ]] || ! jq -e '.actions | .["volume.create"].served and .["volume.delete"].served' "$tmp/body" >/dev/null; then
  echo "This deployment must support creating and deleting volumes" >&2
  exit 1
fi

request_body=$(jq -nc --arg name "${tmp##*/}" '{display_name:$name}')
status=$(request --json "$request_body" "$base/volumes")
if [[ $status != 201 ]]; then
  echo "Create volume: HTTP $status" >&2
  exit 1
fi
volume_id=$(jq -er '.id | select(test("^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$"))' "$tmp/body")
binding=$(jq -nc --arg kit "$KIT_REF" --arg path "$VOLUME_PATH" --arg id "$volume_id" \
  '{kits:[{ref:$kit}],bindings:{volumes:[{path:$path,volume_id:$id}]}}')

create_sandbox() {
  local status
  status=$(request --json "$binding" "$base/sandboxes")
  case "$status" in
    201|202) ;;
    *) echo "Create sandbox: HTTP $status" >&2; return 1 ;;
  esac
  sandbox_id=$(jq -er '.id | select(test("^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$"))' "$tmp/body")
  if [[ $status == 202 ]]; then
    wait_for_operation
  fi
}

exec_in_sandbox() {
  local payload status
  payload=$(jq -nc --args '$ARGS.positional | {cmd:.}' -- "$@")
  status=$(request --json "$payload" "$base/sandboxes/$sandbox_id/exec")
  if [[ $status != 200 ]] || ! jq -e '.exit_code == 0 and .incomplete == false' "$tmp/body" >/dev/null; then
    echo "Command failed or returned incomplete output (HTTP $status)" >&2
    return 1
  fi
}

marker="${VOLUME_PATH%/}/checkpoint.txt"
create_sandbox
exec_in_sandbox sh -c 'printf "%s\n" checkpoint > "$1"' write-marker "$marker"
delete_sandbox

create_sandbox
exec_in_sandbox cat "$marker"
if ! jq -e '.stdout | @base64d == "checkpoint\n"' "$tmp/body" >/dev/null; then
  echo "Recovered content did not match the checkpoint" >&2
  exit 1
fi
jq -j '.stdout | @base64d' "$tmp/body"
