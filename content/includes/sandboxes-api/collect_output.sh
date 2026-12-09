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
: "${SANDBOX_ID:?Set SANDBOX_ID to the ID of a running sandbox}"
if [[ ! $SANDBOX_ID =~ ^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$ ]]; then
  echo "Set SANDBOX_ID to a valid sandbox ID" >&2
  exit 1
fi

processes_url="$base_url/v0/sandboxes/$SANDBOX_ID/processes"

process=$(curl --disable --silent --show-error --fail --max-time 15 \
  "${transport[@]}" --request POST "$processes_url" \
  --json '{"cmd":["sh","-c","echo first; sleep 2; echo second"]}')
process_id=$(jq -er '.id | select(test("^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$"))' <<< "$process")

cursor=0
deadline=$((SECONDS + 30))
while (( SECONDS < deadline )); do
  page=$(curl --disable --silent --show-error --fail-with-body \
    --max-time "$((deadline - SECONDS))" "${transport[@]}" \
    --get --data-urlencode "resume_from=$cursor" "$processes_url/$process_id/output") || {
    if jq -e '.error.code == "failed_precondition"' <<< "$page" >/dev/null 2>&1; then
      echo "Output expired before cursor $cursor could be read" >&2
    fi
    exit 1
  }

  # The cursors are uint64 strings. Compare their lengths before comparing digits.
  if jq -e --arg cursor "$cursor" '
    .retention | .truncated == true and
    (.oldest_available_cursor as $oldest |
      ($cursor | length) < ($oldest | length) or
      (($cursor | length) == ($oldest | length) and $cursor < $oldest))
  ' <<< "$page" >/dev/null; then
    echo "Output expired before cursor $cursor could be read" >&2
    exit 1
  fi

  chunks=$(jq -c '.chunks[]' <<< "$page")
  cursor=$(jq -er '.next_resume_from' <<< "$page")
  if [[ -n $chunks ]]; then
    while IFS= read -r chunk; do
      if [[ $(jq -r '.stream' <<< "$chunk") == stderr ]]; then
        jq -j '.data | @base64d' <<< "$chunk" >&2
      else
        jq -j '.data | @base64d' <<< "$chunk"
      fi
    done <<< "$chunks"
    continue
  fi

  if jq -e '.exited != null' <<< "$page" >/dev/null; then
    exit_code=$(jq -er '.exited.exit_code' <<< "$page")
    if [[ $exit_code != 0 ]]; then
      echo "Command exited with status $exit_code" >&2
      exit 1
    fi
    exit 0
  fi
  sleep 1
done

echo "Timed out collecting output for process $process_id" >&2
exit 1
