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

The [Go SDK](go-sdk.md) uses the local daemon by default. Create a sandbox
and print the command's stdout and stderr together.

```go
ctx := context.Background()
box, _ := sandbox.CreateSandbox(ctx)
b, _ := box.Command("echo", "hello world").CombinedOutput(ctx)
fmt.Println(string(b))
```

Look for `hello world`. In your application, check each returned error and
call `box.Delete(ctx)` to clean up the sandbox when you're done.

{{< /tab >}}
{{< tab name="curl" >}}

On Linux or macOS, use Bash, curl 7.87 or later, and jq. Get the socket path from the running daemon and create a sandbox:

```bash
SANDBOX_SOCKET=$(sbx daemon status --json | jq -er '.socket | select(type == "string" and length > 0)') &&
  export SANDBOX_SOCKET &&
  curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" --include --json '{}' http://localhost/v0/sandboxes
```

A `201` means the sandbox is ready. If the API returns `202`, use the
response's `Location` to [wait for the create operation](guides/operations.md#wait-for-a-mutation)
over the same socket. Set `SANDBOX_ID` to the `id` in the create response
body before running the command:

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" --json '{"cmd":["echo","hello world"]}' \
  "http://localhost/v0/sandboxes/$SANDBOX_ID/exec" |
  jq '{exit_code, stdout:(.stdout | @base64d)}'
```

The response shows `exit_code: 0` and `hello world`. Delete the sandbox by the same ID:

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" --include --request DELETE \
  "http://localhost/v0/sandboxes/$SANDBOX_ID?force=true"
```

If deletion returns `202`, [wait for the delete operation](guides/operations.md#wait-for-a-mutation) using the new `Location`.

{{< /tab >}}
{{< /tabs >}}

## Connect to Cloud

When you need Docker-managed execution, [set up the Cloud connection](connect.md#cloud). For curl, see the Cloud examples for [creating a sandbox](guides/lifecycle.md#create-and-find-a-sandbox) and [running a command](guides/processes.md#run-a-short-command). In Go, create a Cloud client with the credentials from [Authentication](authentication.md), then call `client.Sandboxes.Create(ctx)` on that client. Use the returned sandbox to run your command.

## Try the complete example

The downloadable Bash example handles deadlines, cleanup, and incomplete output. Use the local or Cloud setup from [Connect](connect.md). Unset `SANDBOX_ID` so the example creates a disposable sandbox.

[Download `run_command.sh`](/reference/api/sandboxes/examples/run_command.sh) and run `bash run_command.sh`. This example prints `hello from the sandbox`.

Next, learn how to [collect background output](guides/processes.md#start-a-job-and-collect-its-output) or [save an agent's work](workflows/save-agent-state.md).
