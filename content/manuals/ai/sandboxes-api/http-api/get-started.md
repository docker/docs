---
title: Get started with the Sandboxes HTTP API
linkTitle: Get started
description: Create a local sandbox, run a command, and delete it using curl.
keywords: Docker Sandboxes, HTTP API, curl, local sandbox, quickstart
weight: 10
---

This quickstart uses curl to run `echo` in a local sandbox. You create the
sandbox, use its ID to run the command, and delete it when you finish.

## Run a command locally

On Linux or macOS, you need Bash, curl 7.87 or later, and jq.
[Set up the local daemon](../connect.md#local) with `sbx` v0.56.0 or later.

Read the daemon's socket path with jq so curl knows where to send the requests.

```bash
SANDBOX_SOCKET=$(sbx daemon status --json | jq -er '.socket | select(type == "string" and length > 0)') &&
  export SANDBOX_SOCKET
```

1. Create the sandbox. Set `SANDBOX_ID` to the `id` in the response body.
   If the API returns `202`, wait for the sandbox to be ready.
   [Poll the operation](/reference/api/sandboxes/latest/operations/getOperation/)
   at the URL in the `Location` header until its status is `succeeded`.

   ```bash
   curl -fsSi --unix-socket "$SANDBOX_SOCKET" \
     -X POST --json '{}' http://localhost/v0/sandboxes
   ```

2. Run `echo` in the sandbox you created. jq decodes stdout from Base64.
   Look for `hello world` and an exit code of `0`.

   ```bash
   curl -fsS --unix-socket "$SANDBOX_SOCKET" \
     -X POST --json '{"cmd":["echo","hello world"]}' \
     "http://localhost/v0/sandboxes/$SANDBOX_ID/exec" |
     jq '{exit_code, stdout: (.stdout | @base64d)}'
   ```

3. Delete the sandbox. If you get `202`, [wait for the operation](/reference/api/sandboxes/latest/operations/getOperation/)
   in the new `Location` header.

   ```bash
   curl -fsSi --unix-socket "$SANDBOX_SOCKET" \
     -X DELETE "http://localhost/v0/sandboxes/$SANDBOX_ID?force=true"
   ```

## Connect to Cloud

[Get a Cloud bearer token](../authentication.md#http-api). Send the same paths
and request bodies to `https://public-api.docker.com`, with
`Authorization: Bearer $DOCKER_API_TOKEN` on each request.

The [HTTP API reference](/reference/api/sandboxes/latest/) lists the supported
operations, request fields, and responses.
