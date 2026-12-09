---
title: Docker Sandboxes API and Go SDK
linkTitle: Sandboxes API and SDK
description: Build local and Cloud sandbox workflows with the HTTP API and Go SDK.
keywords: Docker Sandboxes, Cloud, HTTP API, Go SDK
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
  - title: Get started with HTTP
    description: Use curl to create a sandbox, run a command, and clean up.
    link: /ai/sandboxes-api/http-api/get-started/
    icon: terminal
---

Use Docker Sandboxes from your application to run commands, tools, or agents
in isolated environments on your machine or in Docker-managed Cloud Sandboxes.
Start with the Go SDK to create a local sandbox and read command output.

> [!NOTE]
>
> This API is experimental. Features, interfaces, and behavior may change.

```go
import sandbox "github.com/docker/sandbox-sdk/go"

ctx := context.Background()
box, _ := sandbox.CreateSandbox(ctx)
defer box.Delete(ctx)
output, _ := box.Command("echo", "hello world").CombinedOutput(ctx)
fmt.Print(string(output))
```

{{< grid cols=2 level=2 >}}

For integrations using `https://connect.docker.com/sandboxes`, see the
[legacy HTTP reference](/reference/api/sandboxes/legacy/).

Report issues in the [Docker Sandboxes issue tracker](https://github.com/docker/sbx-releases/issues)
with `[API]` in the title.
