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
cascade:
  params:
    apiReferenceBanner: false
grid:
  - title: Go SDK quickstart
    description: Run your first command in a local sandbox with Go.
    link: /ai/sandboxes-api/go-sdk/get-started/
    icon: rocket
  - title: Go SDK guides
    description: Build applications with the Sandboxes SDK.
    link: /ai/sandboxes-api/go-sdk/guides/
    icon: book-open
  - title: HTTP API quickstart
    description: Create a sandbox and run a command with curl.
    link: /ai/sandboxes-api/http-api/get-started/
    icon: terminal
  - title: HTTP API reference
    description: Look up operations, request fields, and responses.
    link: /reference/api/sandboxes/latest/
    icon: list
---

```go
import sandbox "github.com/docker/sandbox-sdk/go"

ctx := context.Background()
box, _ := sandbox.CreateSandbox(ctx)
b, _ := box.Command("echo", "hello world").CombinedOutput(ctx)
fmt.Println(string(b))
```

{{< grid level=2 >}}

> [!NOTE]
>
> This API is experimental. Features, interfaces, and behavior may change.

For integrations using `https://connect.docker.com/sandboxes`, see the
[legacy HTTP reference](/reference/api/sandboxes/legacy/).

Report issues in the [Docker Sandboxes issue tracker](https://github.com/docker/sbx-releases/issues)
with `[API]` in the title.
