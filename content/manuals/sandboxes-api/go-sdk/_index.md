---
title: Docker Sandboxes Go SDK
linkTitle: Go SDK
description: Install the Go SDK and find examples for working with Docker Sandboxes.
keywords: Docker Sandboxes, Go SDK, module, API reference
weight: 10
aliases:
  - /ai/sandboxes-api/go-sdk/
  - /ai/sandboxes-api/guides/
  - /ai/sandboxes-api/go-sdk/guides/
---

The Go SDK gives your application a way to run commands and manage sandboxes
on your machine or in Cloud. [Run your first command](get-started.md) to try it
locally, then use the guides below to adapt the example to your application.

## Install the Go SDK

The SDK requires Go 1.27.0 or later. Run this command from your module directory.

```bash
go get github.com/docker/sandbox-sdk/go
```

See the [SDK README](https://github.com/docker/sandbox-sdk/tree/main/go#readme)
for a quick introduction. The [example programs](https://github.com/docker/sandbox-sdk-samples)
show how to run commands and attach a terminal.

## Use the examples

Import the Go SDK as `sandbox` and pass a context such as
`context.Background()` as `ctx`. The [quickstart](get-started.md) uses
`sandbox.CreateSandbox`, which connects to the local daemon by default.

For examples that use `client`, create a [local or Cloud client](../connect.md).
Use the same client to create a sandbox and work with its resources. If you
already have a sandbox ID, get the `box` handle with
`client.Sandboxes.Get(ctx, id)`.

## SDK topics

| SDK surface | Guide |
| --- | --- |
| `Client.Sandboxes`, `Sandbox`, `SandboxSpec` | [Lifecycle](lifecycle.md) and [environments](environments.md) |
| `Client.Kits`, `KitCommands` | [Kits and environments](environments.md) and [running an agent](environments.md#run-an-agent) |
| `Cmd`, `Process`, `Attachment`, `Console` | [Processes and output](processes.md) |
| `Client.Volumes`, `Volume`, `StorageMount` | [Volumes and host directories](volumes.md) |
| `Sandbox.CreatePort`, `Port` | [Connectivity](connectivity.md) |
| `Client.Secrets`, `Secret` | [Secrets](secrets.md) |
| `Client.Features`, `Operation[T]` | [Deployment features and asynchronous operations](operations.md) |
| `Error`, `OperationError`, `ExitError` | [Troubleshooting](../troubleshooting.md) |

For operations without a typed Go method, such as transferring files, taking
snapshots, or scheduling work, see the [HTTP API reference](/reference/api/sandboxes/latest/).
