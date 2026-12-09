---
title: Processes and output
linkTitle: Processes and output
description: Pick an execution model, read the result, and resume or attach to a running process.
keywords: Docker Sandboxes, command execution, process output, WebSocket, Go SDK
weight: 30
---

Start with a [running sandbox](lifecycle.md#create-and-find-a-sandbox). Choose an execution model based on how long the work runs and how your application uses its output.

| If you need to | Use | Go SDK |
| --- | --- | --- |
| Run a short command and inspect its captured result | Synchronous exec | `Cmd.Exec` |
| Start work, read results incrementally, or collect them from another client | Background process and output cursor | `Cmd.Start` and `Process.ReadOutput` |
| Stream output, send input, or drive a terminal | WebSocket attach | `Process.Attach`, `Cmd.Run`, or `Process.AttachConsole` |

## Run a short command

The command result includes an exit code, stdout, stderr, and an indication that output hit the capture cap. Treat nonzero exit and truncation as separate outcomes.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
result, err := box.Command("echo", "hello from the sandbox").Exec(ctx)
if err != nil {
    return err
}
fmt.Printf("exit=%d incomplete=%t stdout=%s\n",
    result.ExitCode, result.Incomplete, result.Stdout)
```

The SDK returns stdout and stderr as bytes. A nonzero exit is reported on the result.

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --json '{"cmd":["echo","hello from the sandbox"]}' \
  "http://localhost/v0/sandboxes/$SANDBOX_ID/exec" |
  jq '{exit_code, incomplete, stdout:(.stdout | @base64d)}'
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{"cmd":["echo","hello from the sandbox"]}' \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/exec" |
  jq '{exit_code, incomplete, stdout:(.stdout | @base64d)}'
```

The byte strings are base64 encoded. The jq decoder in this example is for text output.

{{< /tab >}}
{{< /tabs >}}

## Start a job and collect its output

Keep the sandbox and process IDs if another client may need to pick up the work. Start reading from cursor zero. Keep reading until you have both observed exit and drained buffered output.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
process, err := box.Command("sh", "-c", "echo first; sleep 2; echo second").Start(ctx)
if err != nil {
    return err
}
output, err := process.ReadOutput(ctx, 0)
if err != nil {
    return err
}
fmt.Print(string(output.Stdout()))
```

`ReadOutput` drains the available pages and returns `Position` for the next call. Continue polling while `Exited` is nil. Use `ErrOutputLost` to detect an unavailable resume position. The complete example below also shows handling a deadline and preserving already-read output when a later read fails.

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
process=$(curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --json '{"cmd":["sh","-c","echo first; sleep 2; echo second"]}' \
  "http://localhost/v0/sandboxes/$SANDBOX_ID/processes") &&
process_id=$(jq -er '.id' <<< "$process")
```

```bash
cursor=0
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --url-query "resume_from=$cursor" \
  "http://localhost/v0/sandboxes/$SANDBOX_ID/processes/$process_id/output" | jq .
```

**Cloud**

```bash
process=$(curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{"cmd":["sh","-c","echo first; sleep 2; echo second"]}' \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/processes") &&
process_id=$(jq -er '.id' <<< "$process")
```

```bash
cursor=0
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --url-query "resume_from=$cursor" \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/processes/$process_id/output" | jq .
```

| Result | Next step |
| --- | --- |
| One or more chunks | Decode and consume the chunks, then read again at `next_resume_from`. |
| Empty page without `exited` | Wait briefly and read again. |
| Empty page with `exited` | Check `exited.exit_code` and finish. |

Keep HTTP cursors as decimal strings. If retention has overtaken your cursor or a resume is rejected with `failed_precondition`, report the gap.

{{< /tab >}}
{{< /tabs >}}

## Attach to a terminal

Start the process with a pseudo-terminal when it needs terminal input or resize events. An attachment has its own lifetime. On reconnect, resume from the last output position. Handle input as potentially lost when the connection drops during a write.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
cmd := box.Command("sh")
cmd.Console = sandbox.CurrentConsole()
return cmd.Run(ctx)
```

For programmatic stdin and output, use `Process.Attach`. Choose `OutputChunked` when you need chunk positions for a later resumption.

{{< /tab >}}
{{< tab name="curl" >}}

Start a shell with a PTY over HTTP:

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --json '{"cmd":["sh"],"pty":{"initial_size":{"rows":24,"cols":80}}}' \
  "http://localhost/v0/sandboxes/$SANDBOX_ID/processes" | jq -r '.id'
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{"cmd":["sh"],"pty":{"initial_size":{"rows":24,"cols":80}}}' \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/processes" | jq -r '.id'
```

Use a WebSocket client for the attach frames. Follow the [interact operation](/reference/api/sandboxes/latest/operations/interactProcess/) for subprotocols, authentication, and frame formats.

{{< /tab >}}
{{< /tabs >}}

## Run the complete examples

Export the ID of a running local or Cloud sandbox as `SANDBOX_ID` and use the matching target from [Connect](../connect.md). The short-command example checks exit and truncation. The background example prints two lines separated by a pause and drains through exit.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

Use the [short command](#run-a-short-command) or [background job](#start-a-job-and-collect-its-output) snippet in your Go application. Handle a deadline and preserve any output returned before an error.

{{< /tab >}}
{{< tab name="curl" >}}

- [Download `run_command.sh`](/reference/api/sandboxes/examples/run_command.sh) and run `bash run_command.sh`.
- [Download `collect_output.sh`](/reference/api/sandboxes/examples/collect_output.sh) and run `bash collect_output.sh`.

```bash {title="collect_output.sh" collapse=true}
{{% include "sandboxes-api/collect_output.sh" %}}
```

{{< /tab >}}
{{< /tabs >}}

To save a copy on your machine, redirect the example's stdout to `job.log` and stderr to `job.err` using `> job.log 2> job.err`. The program exits nonzero if it cannot complete collection.

## HTTP operation reference

- [List the processes of a sandbox](/reference/api/sandboxes/latest/operations/listProcesses/)
- [Start a process in a sandbox](/reference/api/sandboxes/latest/operations/startProcess/)
- [Run a command to completion and return its output](/reference/api/sandboxes/latest/operations/execProcess/)
- [Get a process](/reference/api/sandboxes/latest/operations/getProcess/)
- [Read the output of a process from a cursor](/reference/api/sandboxes/latest/operations/getProcessOutput/)
- [Send a signal to a process](/reference/api/sandboxes/latest/operations/signalProcess/)
- [Attach to a process over a WebSocket](/reference/api/sandboxes/latest/operations/interactProcess/)
