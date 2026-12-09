---
title: Get started with the Sandboxes HTTP API
linkTitle: Get started
description: Create a local sandbox, run a command, and delete it using curl.
keywords: Docker Sandboxes, HTTP API, curl, local sandbox, quickstart
weight: 10
---

Create a local sandbox, run a command, and clean up using the HTTP API.

## Run a command locally

On Linux or macOS, use Bash, curl 7.87 or later, and jq. Use `sbx` v0.56.0 or
later and [set up the local daemon](../connect.md#local). Use jq to read the socket path
from the daemon status:

```bash
SANDBOX_SOCKET=$(sbx daemon status --json | jq -er '.socket | select(type == "string" and length > 0)') &&
  export SANDBOX_SOCKET
```

1. Create a sandbox. In the response body, copy `id` and set `SANDBOX_ID`
   to that value. If you get `202`, [poll the operation](/reference/api/sandboxes/latest/operations/getOperation/)
   in the `Location` header until its status is `succeeded`.

   ```bash
   curl -fsSi --unix-socket "$SANDBOX_SOCKET" \
     -X POST --json '{}' http://localhost/v0/sandboxes
   ```

2. Run the command. Look for `hello world` and exit code `0`.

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

Follow [Cloud authentication](../authentication.md#http-api) to obtain a bearer
token. Use `https://public-api.docker.com` and send
`Authorization: Bearer $DOCKER_API_TOKEN` on each request. Use the same
operation paths and request bodies.

The [HTTP API reference](/reference/api/sandboxes/latest/) lists the supported
operations, request fields, and responses.
