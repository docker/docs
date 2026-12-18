---
title: Docker Sandboxes SDK
linkTitle: Sandboxes API and SDK
description: Create local and cloud sandboxes and run commands from your application with the Go SDK, TypeScript SDK, or REST API.
keywords: Docker Sandboxes, Cloud, REST API, Go SDK, TypeScript SDK
weight: 15
aliases:
  - /ai/sandboxes-api/
  - /ai/sandboxes/api/
params:
  apiReferenceBanner: false
  sidebar:
    group: AI and agents
    groups:
      - Setup and support
cascade:
  params:
    apiReferenceBanner: false
grid:
  - title: Get started with the SDK
    description: Install the Go or TypeScript SDK and run your first command in a local sandbox.
    link: /sandboxes-api/sdk/get-started/
    icon: code
  - title: Get started with the REST API
    description: Create a sandbox, run a command, and clean up with the REST API.
    link: /sandboxes-api/http-api/get-started/
    icon: terminal
---

Use the Go SDK, TypeScript SDK, or REST API to create and manage isolated
sandboxes from your application. Run agents, tools, and jobs on your machine
or in Docker Cloud Sandboxes.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
package main

import (
    "context"
    "fmt"

    sandbox "github.com/docker/sandbox-sdk/go"
)

func main() {
    ctx := context.Background()

    box, _ := sandbox.CreateSandbox(ctx)
    defer box.Delete(ctx)

    out, _ := box.Command("echo", "hello world").CombinedOutput(ctx)
    fmt.Println(string(out))
}
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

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

{{< /tab >}}
{{< /tabs >}}

Each example starts a local sandbox, runs `echo`, and prints what the command
returns. It deletes the sandbox on exit.

{{< grid cols=2 level=2 >}}

Report issues in the [Docker Sandboxes SDK issue tracker](https://github.com/docker/sandbox-sdk/issues).

> [!NOTE]
>
> This API is experimental. Features, interfaces, and behavior may change.
