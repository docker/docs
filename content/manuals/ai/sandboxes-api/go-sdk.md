---
title: Go SDK
description: Set up the Go client and find the SDK types for common Sandbox API tasks.
keywords: Docker Sandboxes, Go SDK, module, API reference
weight: 60
---

The Go SDK provides typed clients for local and Cloud sandboxes. Installation
instructions and the module path will be available when the Go SDK is released.

Use `NewCloudClient` for the hosted service and pass credentials explicitly. `NewLocalClient` connects to the local sandbox daemon when it serves the API. Choose a client for your [local or Cloud connection](connect.md). Check [local and Cloud API differences](cloud-vs-local.md) and [deployment features](guides/operations.md#check-what-your-deployment-serves) before adapting them.

| SDK surface | Guide |
| --- | --- |
| `Client.Sandboxes`, `Sandbox`, `SandboxSpec` | [Lifecycle](guides/lifecycle.md) and [environments](guides/environments.md) |
| `Client.Kits`, `KitCommands` | [Kits and environments](guides/environments.md) |
| `Cmd`, `Process`, `Attachment`, `Console` | [Processes and output](guides/processes.md) |
| `Client.Volumes`, `Volume` | [Volumes](guides/volumes.md) |
| `Sandbox.CreatePort`, `Port` | [Connectivity](guides/connectivity.md) |
| `Client.Secrets`, `Secret` | [Secrets](guides/secrets.md) |
| `Client.Features`, `Operation[T]` | [Deployment features and asynchronous operations](guides/operations.md) |
| `Error`, `OperationError`, `ExitError` | [Troubleshooting](troubleshooting.md) |

The [HTTP reference](/reference/api/sandboxes/latest/) covers direct file HTTP calls, snapshots and images, policy management, MCP server management, schedules, and other operations without a typed Go method. The guides identify these gaps where they affect the workflow.
