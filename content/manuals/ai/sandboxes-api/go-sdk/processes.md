---
title: Processes and output
linkTitle: Processes and output
description: Run commands, collect or stream output, and attach to a terminal.
keywords: Docker Sandboxes, command execution, process output, WebSocket, Go SDK
weight: 30
aliases:
  - /ai/sandboxes-api/guides/processes/
  - /ai/sandboxes-api/go-sdk/guides/processes/
---

Once you have a [running sandbox](lifecycle.md#create-and-find-a-sandbox),
choose how to run the command based on when you need its output. You can wait
for a short command, start a job and come back for the result, or stream
output as the command runs.

| If you need to | Use | Go SDK |
| --- | --- | --- |
| Run a short command and read its result | Synchronous exec | `Cmd.Exec` |
| Start a job and read its output now or later | Background process | `Cmd.Start` and `Process.ReadOutput` |
| Stream output as it arrives | Output stream | `Cmd.Run` with `Cmd.Stdout` and `Cmd.Stderr`, or `Process.FollowOutput` |
| Send input or use a terminal | WebSocket attach | `Process.Attach`, `Process.AttachConsole`, or `Cmd.Run` with `Cmd.Console` |

## Run a short command

`Exec` waits for the command to finish. Its result has the exit code and the
bytes captured from stdout and stderr. Check `Incomplete` separately from
the exit code. The flag tells you if the command hit the output limit.

```go
result, err := box.Command("echo", "hello from the sandbox").Exec(ctx)
if err != nil {
    return err
}
fmt.Printf("exit=%d incomplete=%t stdout=%s\n",
    result.ExitCode, result.Incomplete, result.Stdout)
```

## Start a job and collect its output

Keep the sandbox and process IDs if another client needs to collect the
result. This example starts a job that prints two lines, waits for it to
finish, and reads its output from the beginning.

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

You can also call `ReadOutput` while the job runs. Start at cursor zero and
pass the returned `Position` to the next call. Continue until the process
has exited and you've read the remaining output. If the requested output
is no longer available, the SDK returns `ErrOutputLost`.

## Stream output as it arrives

For a new command, set `Stdout` and `Stderr` and call `Run`. The SDK writes each
stream to its writer as output arrives. `Run` waits for the command to finish
and returns an `*sandbox.ExitError` on a nonzero exit.

```go
cmd := box.Command("sh", "-c", "echo first; sleep 2; echo second")
cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
return cmd.Run(ctx)
```

For a process you've already started, get a handle from `Start` or
`box.GetProcess` and call `FollowOutput`. Pass `0` to read from the beginning,
or pass a position returned by `ReadOutput` to continue from there.

```go
output := process.FollowOutput(ctx, 0)
defer output.Close()

_, err := io.Copy(os.Stdout, output)
return err
```

Pass `sandbox.OutputStreamStdout` as a third argument to follow stdout only.
Use `process.Wait` to get the exit status. Both streaming examples use the
process WebSocket and return an error that matches `sandbox.ErrNotSupported`
if the deployment doesn't support it.

## Attach to a terminal

Use a pseudo-terminal for commands that need terminal input or resize events.
This example runs a shell with the current terminal.

```go
cmd := box.Command("sh")
cmd.Console = sandbox.CurrentConsole()
return cmd.Run(ctx)
```

To handle input and output in your application, use `Process.Attach`.
If the connection drops, reconnect from the last output position. Use
`OutputChunked` to track positions, and treat any input in flight when the
connection dropped as potentially lost.
