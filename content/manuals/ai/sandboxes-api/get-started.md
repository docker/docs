---
title: Run your first command
description: Run a short command in a local sandbox, then try the same workflow in Cloud.
keywords: Docker Sandboxes, HTTP API, Go SDK, local sandbox, Cloud
weight: 10
---

Create a disposable sandbox on your machine and run a command in it.

## Set up with a coding agent

Choose Go or curl and copy the prompt into your coding agent.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```text
Help me run my first command in a local Docker sandbox using the
Docker Sandboxes Go SDK.

Check for sbx v0.56.0 or later and Go. Use the local setup guide to help
me install or sign in if needed. Ask before changing daemon settings
or restarting it.
{{< ref "connect.md#local" >}}

Check whether the Go SDK is available in this project. If you need
help finding it, use {{< ref "go-sdk.md" >}}.
Ask before changing my project's dependencies.

Use sandbox.CreateSandbox to create a disposable local sandbox
and run echo "hello world" with CombinedOutput. Follow this example.
{{< ref "get-started.md#run-a-command-locally" >}}

Show me the output and exit status, then delete the sandbox you created.
Use the local daemon for the entire test.
```

{{< /tab >}}
{{< tab name="curl" >}}

```text
Help me run my first command in a local Docker sandbox using curl.

Check for sbx v0.56.0 or later, curl, and jq. Use the local setup guide
to help me install or sign in if needed. Ask before changing daemon
settings or restarting it.
{{< ref "connect.md#local" >}}

Create a disposable sandbox over the local Unix socket and run
echo "hello world". Follow the curl example.
{{< ref "get-started.md#run-a-command-locally" >}}

Show me the output and exit status, then delete the sandbox you created.
Use the local daemon for the entire test.
```

{{< /tab >}}
{{< /tabs >}}

## Run a command locally

Use `sbx` v0.56.0 or later and [set up the local daemon](connect.md#local). The API call uses the local socket and the daemon's sign-in.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

The Go SDK uses the local daemon by default. When the [Go SDK](go-sdk.md)
is released, follow its installation instructions to set up a Go module.
Save this as `main.go` and replace `SANDBOX_SDK_IMPORT_PATH` with the SDK
package path.

```go
package main

import (
    "context"
    "errors"
    "fmt"
    "log"
    "time"

    sandbox "SANDBOX_SDK_IMPORT_PATH"
)

func main() {
    ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
    defer cancel()

    box, err := sandbox.CreateSandbox(ctx)
    if err != nil {
        log.Fatal(err)
    }

    output, errRun := box.Command("echo", "hello world").CombinedOutput(ctx)
    fmt.Print(string(output))

    cleanupCtx, cancelCleanup := context.WithTimeout(context.Background(), time.Minute)
    defer cancelCleanup()
    if err := errors.Join(errRun, box.Delete(cleanupCtx)); err != nil {
        log.Fatal(err)
    }
}
```

Run `go run .` from the directory containing the example and its Go module.
The program prints `hello world` and deletes the sandbox, even if the command
fails.

{{< /tab >}}
{{< tab name="curl" >}}

Use Bash, curl 7.87 or later, and jq on Linux or macOS. Set
`SANDBOX_SOCKET` as shown in [Connect locally](connect.md#local).

1. Create a sandbox. In the response body, copy `id` and set `SANDBOX_ID`
   to that value. If you get `202`, [wait for the operation](guides/operations.md#wait-for-a-mutation)
   in the `Location` header before continuing.

   ```bash
   curl -fsSi --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
     --json '{}' http://localhost/v0/sandboxes
   ```

2. Run the command. Look for `hello world` and exit code `0`.

   ```bash
   curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
     --json '{"cmd":["echo","hello world"]}' \
     "http://localhost/v0/sandboxes/$SANDBOX_ID/exec" |
     jq '{exit_code, stdout: (.stdout | @base64d)}'
   ```

3. Delete the sandbox. If you get `202`, [wait for the operation](guides/operations.md#wait-for-a-mutation)
   in the new `Location` header.

   ```bash
   curl -fsSi --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
     -X DELETE "http://localhost/v0/sandboxes/$SANDBOX_ID?force=true"
   ```

{{< /tab >}}
{{< /tabs >}}

## Connect to Cloud

When you need Docker-managed execution, [set up the Cloud connection](connect.md#cloud). For curl, see the Cloud examples for [creating a sandbox](guides/lifecycle.md#create-and-find-a-sandbox) and [running a command](guides/processes.md#run-a-short-command). In Go, create a Cloud client with the credentials from [Authentication](authentication.md), then call `client.Sandboxes.Create(ctx)` on that client. Use the returned sandbox to run your command.

## Download the Bash example

The downloadable Bash example handles deadlines, cleanup, and incomplete output. Use the local or Cloud setup from [Connect](connect.md). Unset `SANDBOX_ID` so the example creates a disposable sandbox.

[Download `run_command.sh`](/reference/api/sandboxes/examples/run_command.sh) and run `bash run_command.sh`. This example prints `hello from the sandbox`.

Next, learn how to [collect background output](guides/processes.md#start-a-job-and-collect-its-output) or [save an agent's work](workflows/save-agent-state.md).
