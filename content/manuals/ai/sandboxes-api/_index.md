---
title: Docker Sandboxes SDK
linkTitle: Sandboxes API and SDK
description: Create sandboxes and run commands from your application with the SDK or REST API.
keywords: Docker Sandboxes, Cloud, REST API, Go SDK
weight: 15
aliases:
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
  - title: Get started with Go
    description: Install the Go SDK and run your first command in a local sandbox.
    link: /ai/sandboxes-api/go-sdk/get-started/
    icon: code
  - title: Get started with the REST API
    description: Create a sandbox, run a command, and clean up with the REST API.
    link: /ai/sandboxes-api/http-api/get-started/
    icon: terminal
---

Use the Go SDK or REST API to create and manage isolated sandboxes from your
application. Run agents, tools, and jobs on your machine or in Docker Cloud
Sandboxes.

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

This Go program starts a local sandbox, runs `echo`, and prints what the command
returns. It deletes the sandbox on exit.

{{< grid cols=2 level=2 >}}

For integrations using `https://connect.docker.com/sandboxes`, see the
[legacy HTTP reference](/reference/api/sandboxes/legacy/).

Report issues in the [Docker Sandboxes SDK issue tracker](https://github.com/docker/sandbox-sdk/issues).

> [!NOTE]
>
> This API is experimental. Features, interfaces, and behavior may change.
