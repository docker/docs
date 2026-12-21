---
title: Get started with the Sandboxes SDK
linkTitle: Get started
description: Run your first command in a local sandbox using the Go or TypeScript SDK.
keywords: Docker Sandboxes, Go SDK, TypeScript SDK, local sandbox, quickstart
weight: 5
aliases:
  - /sandboxes-api/go-sdk/get-started/
  - /ai/sandboxes-api/go-sdk/get-started/
  - /ai/sandboxes-api/get-started/
---

Print `hello world` from a local sandbox, then delete the sandbox.

{{< copy-as-prompt description="Give this prompt to your coding agent to check your setup and run your first command in a local sandbox." >}}
Help me run my first command in a local Docker sandbox using the
Docker Sandboxes SDK. Ask me to choose Go or TypeScript.

Check for sbx v0.56.0 or later and the runtime for my language.
Use the local setup guide to help me install or sign in if needed. Ask before changing daemon settings
or restarting it.
{{< ref "../connect.md#local" >}}

Check whether this project uses the SDK for my language.
Ask before changing my project's dependencies. Follow these installation steps.
{{< ref "./_index.md#install-the-sdk" >}}

Create a disposable local sandbox. Run echo "hello world" and print the
output. Follow this example.
{{< ref "./get-started.md#run-a-command-locally" >}}

Show me the output and exit status, then delete the sandbox you created.
Use the local daemon for the entire test.
{{< /copy-as-prompt >}}

## Run a command locally

[Set up the local daemon](../connect.md#local) with `sbx` v0.56.0 or later.
The daemon uses your Docker sign-in.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

In an empty directory, run `go mod init hello-sandbox` and [install the Go SDK](_index.md#install-the-sdk).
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

{{< /tab >}}
{{< tab name="TypeScript" >}}

In an empty directory, create an ES module project. Install the SDK and
`tsx` to run TypeScript.

```console
$ npm init -y
$ npm pkg set type=module
$ npm install @docker/sandbox-sdk
$ npm install --save-dev tsx
```

Save the following program as `main.ts`.

```typescript
import { Client } from "@docker/sandbox-sdk";

const client = Client.local();
const box = await client.sandboxes.create();
try {
  const { stdout } = await box.execFile("echo", ["hello world"]);
  process.stdout.write(stdout);
} finally {
  await box.delete();
}
```

Run `npx tsx main.ts`. The program prints `hello world`. The `finally` block
deletes the sandbox even if the command fails.

If your toolchain supports asynchronous disposal, you can declare
`await using box = await client.sandboxes.create()` instead of using
`try` and `finally`. The SDK deletes the sandbox when `box` goes out of scope.

{{< /tab >}}
{{< /tabs >}}

## Connect to Cloud

To run the example in Cloud from your host, [create a Cloud client](../authentication.md#sdk).

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Call `sandbox.SetDefaultClient(client)` before `sandbox.CreateSandbox`.

If you're developing inside a sandbox, try the
[Go example in the Sandboxes API kit](../authentication.md#access-the-cloud-api-from-a-sandbox).
It uses your host's Docker sign-in.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Replace `const client = Client.local();` with the Cloud client declaration.
Keep the same sandbox creation, command, and cleanup code.

{{< /tab >}}
{{< /tabs >}}

Next, learn how to [collect background output](processes.md#start-a-job-and-collect-its-output)
or [mount a volume to keep files between runs](volumes.md).
