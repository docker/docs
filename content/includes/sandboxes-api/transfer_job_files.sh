#!/usr/bin/env bash
set -euo pipefail

: "${DOCKER_API_TOKEN:?Set DOCKER_API_TOKEN to your Sandboxes API token}"
: "${SANDBOX_ID:?Set SANDBOX_ID to the ID of a running sandbox}"
if [[ ! $SANDBOX_ID =~ ^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$ ]]; then
  echo "Set SANDBOX_ID to a valid sandbox ID" >&2
  exit 1
fi

base_url=https://public-api.docker.com
sandbox_url="$base_url/v0/sandboxes/$SANDBOX_ID"

request() {
  curl --disable --silent --show-error --fail --max-time 30 \
    --header "Authorization: Bearer $DOCKER_API_TOKEN" "$@"
}

features=$(request "$base_url/v0/features")
if ! jq -e '.actions | .["file.replace_content"].served and .["file.get_content"].served' \
  <<< "$features" >/dev/null; then
  echo "This deployment does not serve both file-content actions" >&2
  exit 1
fi

tmp=$(mktemp -d "${TMPDIR:-/tmp}/sandbox-files.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT
directory="/tmp/${tmp##*/}"
input_path="$directory/input.txt"
result_path="$directory/count.txt"
printf 'hello\n' > "$tmp/input.txt"
input_size=$(wc -c < "$tmp/input.txt" | tr -d '[:space:]')

upload=$(request --request PUT "$sandbox_url/files/content" \
  --url-query "path=$input_path" --header 'Content-Type: application/octet-stream' \
  --data-binary "@$tmp/input.txt")
if ! jq -e --argjson size "$input_size" '.size_bytes == $size' <<< "$upload" >/dev/null; then
  echo "Uploaded size does not match the input size" >&2
  exit 1
fi

command=$(jq -nc --arg input "$input_path" --arg result "$result_path" \
  '{cmd:["sh","-c","wc -c < \"$1\" > \"$2\"","count",$input,$result]}')
result=$(request --request POST "$sandbox_url/exec" --json "$command")
if ! jq -e '.exit_code == 0' <<< "$result" >/dev/null; then
  jq -r '"Command exited with status \(.exit_code)"' <<< "$result" >&2
  exit 1
fi

# curl reports an incomplete transfer if fewer bytes arrive than Content-Length.
request --url-query "path=$result_path" --output "$tmp/count.txt" "$sandbox_url/files/content"
read -r count < "$tmp/count.txt"
if [[ $count != "$input_size" ]]; then
  echo "Downloaded count does not match the input size" >&2
  exit 1
fi
printf 'Downloaded byte count: %s\nSandbox files: %s\n' "$count" "$directory"
