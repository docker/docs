---
title: Processes and output
linkTitle: Processes and output
description: Pick an execution model, read the result, and resume or attach to a running process.
keywords: Docker Sandboxes, command execution, process output, WebSocket, Go SDK
weight: 30
aliases:
  - /ai/sandboxes-api/guides/processes/
---

Start with a [running sandbox](lifecycle.md#create-and-find-a-sandbox). Choose an execution model based on how long the work runs and how your application uses its output.

| If you need to | Use | Go SDK |
| --- | --- | --- |
| Run a short command and inspect its captured result | Synchronous exec | `Cmd.Exec` |
| Start work, read results incrementally, or collect them from another client | Background process and output cursor | `Cmd.Start` and `Process.ReadOutput` |
| Stream output, send input, or drive a terminal | WebSocket attach | `Process.Attach`, `Cmd.Run`, or `Process.AttachConsole` |

## Run a short command

The command result includes an exit code, stdout, stderr, and an indication that output hit the capture cap. Treat nonzero exit and truncation as separate outcomes.

```go
result, err := box.Command("echo", "hello from the sandbox").Exec(ctx)
if err != nil {
    return err
}
fmt.Printf("exit=%d incomplete=%t stdout=%s\n",
    result.ExitCode, result.Incomplete, result.Stdout)
```

The SDK returns stdout and stderr as bytes. A nonzero exit is reported on the result.

## Start a job and collect its output

Keep the sandbox and process IDs if another client may need to pick up the work.
This example waits for the process to finish, then reads both lines from cursor zero.

```go
process, err := box.Command("sh", "-c", "echo first; sleep 2; echo second").Start(ctx)
if err != nil {
    return err
}
if _, err := process.Wait(ctx); err != nil {
    return err
}
output, err := process.ReadOutput(ctx, 0)
if err != nil {
    return err
}
fmt.Print(string(output.Stdout()))
```

To read while the process runs, call `ReadOutput` before waiting for exit.
It drains available pages and returns `Position` for the next call. Keep reading
until you've observed exit and drained buffered output. Use `ErrOutputLost` to
detect an unavailable resume position.

## Attach to a terminal

Start the process with a pseudo-terminal when it needs terminal input or resize events. An attachment has its own lifetime. On reconnect, resume from the last output position. Handle input as potentially lost when the connection drops during a write.

```go
cmd := box.Command("sh")
cmd.Console = sandbox.CurrentConsole()
return cmd.Run(ctx)
```

For programmatic stdin and output, use `Process.Attach`. Choose `OutputChunked` when you need chunk positions for a later resumption.

## Save command output

Use the [short command](#run-a-short-command) or
[background job](#start-a-job-and-collect-its-output) example in your Go
application. Set a deadline and preserve any output returned before an error.
To save output locally, redirect your program's stdout to `job.log` and stderr
to `job.err` using `> job.log 2> job.err`.
