#!/usr/bin/env bash
set -euo pipefail

base_url=https://public-api.docker.com
if [[ -n ${SANDBOX_SOCKET:-} ]]; then
  base_url=http://localhost
  transport=(--noproxy '*' --unix-socket "$SANDBOX_SOCKET")
else
  : "${DOCKER_API_TOKEN:?Set DOCKER_API_TOKEN to your Sandboxes API token}"
  transport=(--header "Authorization: Bearer $DOCKER_API_TOKEN")
fi
sandbox_id=${SANDBOX_ID:-}
created_id=
tmp=$(mktemp -d "${TMPDIR:-/tmp}/sandbox-command.XXXXXXXX")

request() {
  curl --disable --silent --show-error --max-time 30 \
    "${transport[@]}" \
    --dump-header "$tmp/headers" --output "$tmp/body" --write-out '%{http_code}' \
    "$@"
}

wait_for_operation() {
  local path status operation remaining deadline=$((SECONDS + 120))
  path=$(awk 'tolower($1) == "location:" { sub(/\r$/, "", $2); print $2 }' "$tmp/headers")
  if [[ ! $path =~ ^/v0/operations/[a-zA-Z0-9._:@-]+$ ]]; then
    echo "Expected an operation path in Location" >&2
    return 1
  fi

  while (( (remaining = deadline - SECONDS) > 0 )); do
    status=$(request "$base_url$path" --max-time "$((remaining < 30 ? remaining : 30))") || return
    if [[ $status != 200 ]]; then
      echo "Read operation: HTTP $status" >&2
      return 1
    fi
    operation=$(jq -er '.status' "$tmp/body") || return
    case "$operation" in
      succeeded) return 0 ;;
      running) sleep 1 ;;
      failed)
        jq -r '"Operation failed: \(.failure.reason // "unknown")"' "$tmp/body" >&2
        return 1
        ;;
      *) echo "Unexpected operation status: $operation" >&2; return 1 ;;
    esac
  done
  echo "Timed out waiting for $path" >&2
  return 1
}

delete_sandbox() {
  local status
  status=$(request --request DELETE "$base_url/v0/sandboxes/$created_id?force=true") || return
  case "$status" in
    204|404) return 0 ;;
    202) wait_for_operation ;;
    *) echo "Delete sandbox: HTTP $status" >&2; return 1 ;;
  esac
}

cleanup() {
  local status=$?
  if [[ -n $created_id ]] && ! delete_sandbox; then
    echo "Could not confirm deletion of sandbox $created_id" >&2
    status=1
  fi
  rm -rf "$tmp"
  exit "$status"
}
trap cleanup EXIT

if [[ -z $sandbox_id ]]; then
  key=${tmp##*/}
  payload=$(jq -nc --arg name "docs-command-${key##*.}" '{display_name:$name}')
  if ! status=$(request --request POST "$base_url/v0/sandboxes" \
    --header "Idempotency-Key: $key" --json "$payload"); then
    echo "Create request idempotency key: $key" >&2
    exit 1
  fi
  case "$status" in
    201|202) ;;
    *) echo "Create sandbox: HTTP $status (idempotency key: $key)" >&2; exit 1 ;;
  esac
  if ! created_id=$(jq -er '.id | select(test("^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$"))' "$tmp/body"); then
    echo "Missing sandbox ID (create idempotency key: $key)" >&2
    exit 1
  fi
  sandbox_id=$created_id
  if [[ $status == 202 ]]; then
    wait_for_operation
  fi
fi

if [[ ! $sandbox_id =~ ^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$ ]]; then
  echo "Set SANDBOX_ID to a valid sandbox ID" >&2
  exit 1
fi

status=$(request --request POST "$base_url/v0/sandboxes/$sandbox_id/exec" \
  --json '{"cmd":["echo","hello from the sandbox"]}')
if [[ $status != 200 ]]; then
  echo "Run command: HTTP $status" >&2
  exit 1
fi

jq -j '.stdout | @base64d' "$tmp/body"
jq -j '.stderr | @base64d' "$tmp/body" >&2
if ! jq -e '.exit_code == 0 and .incomplete == false' "$tmp/body" >/dev/null; then
  jq -r '"Command exit code: \(.exit_code), output truncated: \(.incomplete)"' "$tmp/body" >&2
  exit 1
fi
