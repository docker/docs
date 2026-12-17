---
title: Get started with the Sandboxes Go SDK
linkTitle: Get started
description: Run your first command in a local sandbox using the Go SDK.
keywords: Docker Sandboxes, Go SDK, local sandbox, quickstart
weight: 10
aliases:
  - /ai/sandboxes-api/go-sdk/get-started/
  - /ai/sandboxes-api/get-started/
---

Print `hello world` from a local sandbox using a Go program.

{{< copy-as-prompt description="Give this prompt to your coding agent to check your setup and run your first command in a local sandbox." >}}
Help me run my first command in a local Docker sandbox using the
Docker Sandboxes Go SDK.

Check for sbx v0.56.0 or later and Go. Use the local setup guide to help
me install or sign in if needed. Ask before changing daemon settings
or restarting it.
{{< ref "../connect.md#local" >}}

Check whether this project uses `github.com/docker/sandbox-sdk/go`.
Ask before changing my project's dependencies. Follow these installation steps.
{{< ref "./_index.md#install-the-go-sdk" >}}

Use sandbox.CreateSandbox to create a disposable local sandbox
and run echo "hello world" with CombinedOutput. Follow this example.
{{< ref "./get-started.md#run-a-command-locally" >}}

Show me the output and exit status, then delete the sandbox you created.
Use the local daemon for the entire test.
{{< /copy-as-prompt >}}

## Run a command locally

[Set up the local daemon](../connect.md#local) with `sbx` v0.56.0 or later.
The SDK connects to that daemon by default and uses its Docker sign-in.

In an empty directory, run `go mod init hello-sandbox` and [install the Go SDK](_index.md#install-the-go-sdk).
Save the following program as `main.go`.

```go
package main

import (
    "context"
    "fmt"

    sandbox "github.com/docker/sandbox-sdk/go"
)

func main() {
    ctx := context.Background()

    box, err := sandbox.CreateSandbox(ctx)
    if err != nil {
        panic(err)
    }
    defer box.Delete(ctx)

    output, err := box.Command("echo", "hello world").CombinedOutput(ctx)
    if err != nil {
        panic(err)
    }
    fmt.Print(string(output))
}
```

Run `go run .` in the same directory. The program prints `hello world` and
deletes the sandbox when `main` exits.

## Connect to Cloud

To run the example in Cloud from your host, [create a Cloud client](../authentication.md#go-sdk).
Call `sandbox.SetDefaultClient(client)` before `sandbox.CreateSandbox`.

If you're developing inside a sandbox, try the
[Go example in the Sandboxes API kit](../authentication.md#access-the-cloud-api-from-a-sandbox).
It uses your host's Docker sign-in.

Next, learn how to [collect background output](processes.md#start-a-job-and-collect-its-output)
or [mount a volume to keep files between runs](volumes.md).
