---
title: Get started with the Sandboxes REST API
linkTitle: Get started
description: Create a local sandbox, run a command, and delete it using curl.
keywords: Docker Sandboxes, REST API, HTTP API, curl, local sandbox, quickstart
weight: 10
---

This quickstart uses curl to run `echo` in a local sandbox. You create the
sandbox, use its ID to run the command, and delete it when you finish.

## Run a command locally

On Linux or macOS, use curl 7.87 or later.
[Set up the local daemon](../connect.md#local) with `sbx` v0.56.0 or later.

Get the daemon's socket path.

```bash
sbx daemon status --json
```

Set `SANDBOX_SOCKET` to the `socket` value from the response.

```bash
SANDBOX_SOCKET='<socket-path>'
```

1. Create the sandbox. Set `SANDBOX_ID` to the `id` in the response body.
   If the API returns `202`, wait for the sandbox to be ready.
   [Poll the operation](/reference/api/sandboxes/latest/operations/getOperation/)
   at the URL in the `Location` header until its status is `succeeded`.

   ```bash
   curl -sSi --unix-socket "$SANDBOX_SOCKET" \
     -X POST --json '{}' http://localhost/v0/sandboxes
   ```

2. Run `echo` in the sandbox you created. Look for an `exit_code` of `0`
   in the response. The `stdout` field contains `hello world` and a newline
   encoded in Base64.

   ```bash
   curl -sSi --unix-socket "$SANDBOX_SOCKET" \
     -X POST --json '{"cmd":["echo","hello world"]}' \
     "http://localhost/v0/sandboxes/$SANDBOX_ID/exec"
   ```

3. Delete the sandbox. If you get `202`, [wait for the operation](/reference/api/sandboxes/latest/operations/getOperation/)
   in the new `Location` header.

   ```bash
   curl -sSi --unix-socket "$SANDBOX_SOCKET" \
     -X DELETE "http://localhost/v0/sandboxes/$SANDBOX_ID?force=true"
   ```

## Connect to Cloud

[Get a Cloud bearer token](../authentication.md#http-api). Send the same paths
and request bodies to `https://public-api.docker.com`, with
`Authorization: Bearer $DOCKER_API_TOKEN` on each request.

The [HTTP API reference](/reference/api/sandboxes/latest/) lists the supported
operations, request fields, and responses.
