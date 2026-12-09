---
title: Get started with the Sandboxes Go SDK
linkTitle: Get started
description: Run your first command in a local sandbox using the Go SDK.
keywords: Docker Sandboxes, Go SDK, local sandbox, quickstart
weight: 10
aliases:
  - /ai/sandboxes-api/get-started/
---

Run the Go example below yourself, or use the prompt to have a coding agent
walk you through the setup and run it with you.

{{< accordion title="Set up with a coding agent" >}}

Copy the prompt into your coding agent. It checks your local setup, asks
before making changes, and runs a command in a disposable sandbox. It then
shows the result and deletes the sandbox.

```text
Help me run my first command in a local Docker sandbox using the
Docker Sandboxes Go SDK.

Check for sbx v0.56.0 or later and Go. Use the local setup guide to help
me install or sign in if needed. Ask before changing daemon settings
or restarting it.
{{< ref "../connect.md#local" >}}

Check whether this project uses github.com/docker/sandbox-sdk/go.
For installation, use {{< ref "./_index.md#install-the-go-sdk" >}}.
Ask before changing my project's dependencies.

Use sandbox.CreateSandbox to create a disposable local sandbox
and run echo "hello world" with CombinedOutput. Follow this example.
{{< ref "./get-started.md#run-a-command-locally" >}}

Show me the output and exit status, then delete the sandbox you created.
Use the local daemon for the entire test.
```

{{< /accordion >}}

## Run a command locally

Use `sbx` v0.56.0 or later and [set up the local daemon](../connect.md#local).
The SDK uses the daemon's Docker sign-in.

The Go SDK uses the local daemon by default. In an empty directory, run
`go mod init hello-sandbox` and [install the Go SDK](_index.md#install-the-go-sdk).
Save this as `main.go`.

```go
package main

import (
    "context"
    "errors"
    "fmt"
    "log"
    "time"

    sandbox "github.com/docker/sandbox-sdk/go"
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

## Connect to Cloud

For Docker-managed execution, create a Cloud client with the credentials
from [Authentication](../authentication.md), then call
`client.Sandboxes.Create(ctx)`. Use the returned sandbox to run your command.

Next, learn how to [collect background output](guides/processes.md#start-a-job-and-collect-its-output)
or [save an agent's work](workflows/save-agent-state.md).
