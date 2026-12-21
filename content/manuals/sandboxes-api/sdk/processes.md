---
title: Processes and output
linkTitle: Processes and output
description: Run commands, collect or stream output, and attach to a terminal.
keywords: Docker Sandboxes, command execution, process output, WebSocket, Go SDK, TypeScript SDK
weight: 30
aliases:
  - /sandboxes-api/go-sdk/processes/
  - /ai/sandboxes-api/go-sdk/processes/
  - /ai/sandboxes-api/guides/processes/
  - /ai/sandboxes-api/go-sdk/guides/processes/
---

Once you have a [running sandbox](lifecycle.md#create-and-find-a-sandbox),
choose how to run a command based on when you need the output.

| What you need | Go | TypeScript |
| --- | --- | --- |
| Read stdout when the command finishes | `Cmd.Output` | `sandbox.execFile()` |
| Capture stdout and stderr together | `Cmd.CombinedOutput` | `sandbox.command(...).combinedOutput()` |
| Stream output as the command runs | `Cmd.Run` with `Cmd.Stdout` and `Cmd.Stderr` | `command.run()` |
| Start a job and read its output later | `Cmd.Start` and `Process.ReadOutput` | `command.start()` and `job.readOutput()` |
| Find and stop a job | `Sandbox.Processes` and `Process.Signal` | `sandbox.processes()` and `job.signal()` |
| Follow a running job | `Process.FollowOutput` | `job.followOutput()` |
| Use an interactive terminal | `Cmd.Run` with `WithProcessConsole` or `Process.AttachConsole` | `command.run({ console })` |

If the sandbox is stopped, even listing processes can
[start it again](lifecycle.md#check-a-stopped-sandbox).

## Run a short command

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="TypeScript" >}}

Use `execFile` to run a program without a shell and wait for its output.

```typescript
const { stdout } = await sandbox.execFile("echo", ["hello from the sandbox"]);
process.stdout.write(stdout);
```

On a nonzero exit, `execFile` throws a `ProcessExitError` with `exitCode`
and captured `stderr`. If a nonzero exit is an expected result, use
`sandbox.exec()` to get `exitCode`, `stdout`, and `stderr` in the result.
Both methods use WebSockets. If your proxy blocks WebSockets, use
`start` and `readOutput` over HTTP.

{{< /tab >}}
{{< /tabs >}}

### Interpret local exit codes

If a command fails to start, the local daemon reports `126` for an unknown
user or `127` for other startup failures. A command that ran can also return
either code. Check the exit reason and standard error
when available before concluding that a command is missing.

An exit code of `-1` means the daemon couldn't determine how the process
ended. This can happen if you stop a local sandbox while the process runs.

## Start a job and collect its output

Keep the sandbox and process IDs if another client needs to collect the
result. This example starts a job that prints two lines, waits for it to
finish, and reads its output from the beginning.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="TypeScript" >}}

Use `start` to get a process handle. When the job exits, `job.wait()`
returns an object with an `exitCode` field, even when the code is nonzero.

```typescript
const command = sandbox.command("sh", "-c", "echo first; sleep 2; echo second");
const job = await command.start();

const { exitCode } = await job.wait();
const output = await job.readOutput();

process.stdout.write(output.stdout());
process.stderr.write(output.stderr());
console.log("Exit code:", exitCode);
```

To read output while the job runs, pass `{ resumeFrom: output.position }`
to the next `readOutput` call. Continue until `output.exited` is set.
If the requested output is no longer available, the SDK throws
`ProcessOutputLostError`.

{{< /tab >}}
{{< /tabs >}}

## Find and stop a background job

If you plan to reconnect to a sandbox later, tag the job when you start it.
This example starts a five-minute timer.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
job, err := box.Command("sleep", "300").Start(ctx, sandbox.WithProcessTag("timer"))
if err != nil {
    return err
}
fmt.Println(job.ID())
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const job = await sandbox.command("sleep", "300").start({ tag: "timer" });
console.log(job.id);
```

{{< /tab >}}
{{< /tabs >}}

After you [reconnect to the sandbox](lifecycle.md#create-and-find-a-sandbox),
list the running timers. Several processes can share a tag, so use the
process ID to choose which one to stop.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
for await (const job of sandbox.processes({ tag: "timer", status: "running" })) {
  console.log(job.id);
}
```

{{< /tab >}}
{{< /tabs >}}

Use the selected process ID to send `SIGTERM`, then wait for the process
to exit.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

The Go [nohup sample](https://github.com/docker/sandbox-sdk-samples/tree/main/cmd/nohup)
shows how to start a job and check its logs from a later invocation.

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const job = await sandbox.process(processId);
await job.signal("term");
await job.wait();
```

{{< /tab >}}
{{< /tabs >}}

## Stream output as it arrives

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

To stream a command's output, set `Stdout` and `Stderr` and call `Run`. The SDK writes each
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

{{< /tab >}}
{{< tab name="TypeScript" >}}

Pass the output streams to `run` when you start a command. The promise
rejects with a `ProcessExitError` on a nonzero exit.

```typescript
const command = sandbox.command("sh", "-c", "echo first; sleep 2; echo second");
await command.run({ stdout: process.stdout, stderr: process.stderr });
```

For an existing process, use its ID to follow output from the beginning
or pass the position from `readOutput` as `resumeFrom` to continue.

```typescript
import { once } from "node:events";

const job = await sandbox.process(processId);

for await (const chunk of job.followOutput({ resumeFrom: "0" })) {
  const stream = chunk.stream === "stderr" ? process.stderr : process.stdout;
  if (!stream.write(chunk.data)) {
    await once(stream, "drain");
  }
}
```

When the stream's buffer fills, the loop waits for `drain` before writing
more data. Use `await job.wait()` to get the exit status. Both streaming
examples require WebSocket support.

{{< /tab >}}
{{< /tabs >}}

## Attach to a terminal

Use a pseudo-terminal for commands that need terminal input or resize events.
This example runs a shell with the current terminal.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
cmd := box.Command("sh")
return cmd.Run(ctx, sandbox.WithProcessConsole(sandbox.CurrentConsole()))
```

To handle input and output in your application, use `Process.Attach`.
If the connection drops, reconnect from the last output position. Use
`OutputChunked` to track positions, and treat any input in flight when the
connection dropped as potentially lost.

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
import { currentConsole } from "@docker/sandbox-sdk";

await sandbox.command("sh").run({ console: currentConsole() });
```

To handle input and output in your application, call `await job.attach()`.
Track `streamSequence` on output events and pass the last sequence as
`resumeFrom` when reconnecting. Input in flight when the connection drops
can be lost.

{{< /tab >}}
{{< /tabs >}}
