---
title: Docker Sandboxes Go SDK
linkTitle: Go SDK
description: Set up the Go client and find the SDK types for common Sandbox API tasks.
keywords: Docker Sandboxes, Go SDK, module, API reference
weight: 10
---

Use the Go SDK to create and manage local or Cloud sandboxes from Go.
[Run your first command](get-started.md), then browse the [guides](guides/_index.md)
or [workflows](workflows/_index.md).

## Install the Go SDK

Use Go 1.27 or later. From your Go module's directory, run:

```bash
go get github.com/docker/sandbox-sdk/go
```

See the [SDK README](https://github.com/docker/sandbox-sdk/tree/main/go)
for SDK details. The [Go examples](https://github.com/docker/sandbox-sdk/tree/main/examples/go)
show how to use the default client, run commands, and attach a terminal.

Use `NewCloudClient` for the hosted service and pass credentials explicitly. `NewLocalClient` connects to the local sandbox daemon when it serves the API. Choose a client for your [local or Cloud connection](../connect.md). Check [local and Cloud API differences](../cloud-vs-local.md) and [deployment features](guides/operations.md#check-what-your-deployment-serves) before adapting them.

| SDK surface | Guide |
| --- | --- |
| `Client.Sandboxes`, `Sandbox`, `SandboxSpec` | [Lifecycle](guides/lifecycle.md) and [environments](guides/environments.md) |
| `Client.Kits`, `KitCommands` | [Kits and environments](guides/environments.md) |
| `Cmd`, `Process`, `Attachment`, `Console` | [Processes and output](guides/processes.md) |
| `Client.Volumes`, `Volume` | [Volumes](guides/volumes.md) |
| `Sandbox.CreatePort`, `Port` | [Connectivity](guides/connectivity.md) |
| `Client.Secrets`, `Secret` | [Secrets](guides/secrets.md) |
| `Client.Features`, `Operation[T]` | [Deployment features and asynchronous operations](guides/operations.md) |
| `Error`, `OperationError`, `ExitError` | [Troubleshooting](../troubleshooting.md) |

The [HTTP reference](/reference/api/sandboxes/latest/) covers direct file HTTP calls, snapshots and images, policy management, MCP server management, schedules, and other operations without a typed Go method. The guides identify these gaps where they affect the workflow.
