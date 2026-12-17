---
title: Processes and output
linkTitle: Processes and output
description: Run commands, collect or stream output, and attach to a terminal.
keywords: Docker Sandboxes, command execution, process output, WebSocket, Go SDK
weight: 30
aliases:
  - /ai/sandboxes-api/go-sdk/processes/
  - /ai/sandboxes-api/guides/processes/
  - /ai/sandboxes-api/go-sdk/guides/processes/
---

Once you have a [running sandbox](lifecycle.md#create-and-find-a-sandbox),
use `box.Command` to specify the program and its arguments. Choose how to run
it based on when you need the output.

| What you need | Go SDK |
| --- | --- |
| Read stdout when the command finishes | `Cmd.Output` |
| Capture stdout and stderr together | `Cmd.CombinedOutput` |
| Stream output as the command runs | `Cmd.Run` with `Cmd.Stdout` and `Cmd.Stderr` |
| Start a job and read its output later | `Cmd.Start` and `Process.ReadOutput` |
| Find and stop a job | `Sandbox.Processes` and `Process.Signal` |
| Follow a running job | `Process.FollowOutput` |
| Use an interactive terminal | `Cmd.Run` with `WithProcessConsole` or `Process.AttachConsole` |

If the sandbox is stopped, even listing processes can
[start it again](lifecycle.md#check-a-stopped-sandbox).

## Run a short command

`Output` waits for the command to finish and returns its standard output.

```go
out, err := box.Command("echo", "hello from the sandbox").Output(ctx)
if err != nil {
    return err
}
fmt.Print(string(out))
```

If the command exits with a nonzero status, `Output` returns a
`*sandbox.ExitError` with the exit code and captured stderr. To collect both
streams in one byte slice, use `CombinedOutput` as in the
[quickstart](get-started.md#run-a-command-locally).

`Output`, `CombinedOutput`, and `Run` use a WebSocket connection. If your
proxy blocks WebSockets, use `Start` and `ReadOutput` to run a command over HTTP.

### Interpret local exit codes

If a command fails to start, the local daemon reports `126` for an unknown
user or `127` for other startup failures. A command that ran can also return
either code. Check the `Reason` and `Stderr` fields of `sandbox.ExitError`
when available before concluding that a command is missing.

An exit code of `-1` means the daemon couldn't determine how the process
ended. This can happen if you stop a local sandbox while the process runs.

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

## Find and stop a background job

If you plan to reconnect to a sandbox later, tag the job when you start it.
This example starts a five-minute timer.

```go
job, err := box.Command("sleep", "300").Start(ctx, sandbox.WithProcessTag("timer"))
if err != nil {
    return err
}
fmt.Println(job.ID())
```

After you [reconnect to the sandbox](lifecycle.md#create-and-find-a-sandbox),
list the running timers. Several processes can share a tag, so use the
process ID to choose which one to stop.

```go
for job, err := range box.Processes(ctx, sandbox.ListProcessesOptions{
    Tag:    "timer",
    Status: sandbox.ProcessStatusRunning,
}) {
    if err != nil {
        return err
    }
    fmt.Println(job.ID())
}
```

Pass the ID you chose as `id`. Send `SIGTERM` to ask the process to exit,
then wait for it to finish.

```go
job, err := box.Process(ctx, id)
if err != nil {
    return err
}
if err := job.Signal(ctx, sandbox.SignalTerm); err != nil {
    return err
}
_, err = job.Wait(ctx)
return err
```

The [nohup sample](https://github.com/docker/sandbox-sdk-samples/tree/main/cmd/nohup)
shows how to start a job and check its logs from a later invocation.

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
`box.Process(ctx, id)` and call `FollowOutput`. Pass `0` to read from the beginning,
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
return cmd.Run(ctx, sandbox.WithProcessConsole(sandbox.CurrentConsole()))
```

To handle input and output in your application, use `Process.Attach`.
If the connection drops, reconnect from the last output position. Use
`OutputChunked` to track positions, and treat any input in flight when the
connection dropped as potentially lost.
