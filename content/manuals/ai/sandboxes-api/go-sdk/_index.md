---
title: Docker Sandboxes Go SDK
linkTitle: Go SDK
description: Install the Go SDK and find examples for working with Docker Sandboxes.
keywords: Docker Sandboxes, Go SDK, module, API reference
weight: 10
aliases:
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

The [SDK README](https://github.com/docker/sandbox-sdk/tree/main/go#readme) covers
client options. The [example programs](https://github.com/docker/sandbox-sdk/tree/main/examples/go)
show how to run commands and attach a terminal.

## Use the examples

Import the Go SDK as `sandbox` and pass a context such as
`context.Background()` as `ctx`. Package-level calls such as
`sandbox.CreateSandbox` connect to the local daemon by default.
To use the same calls in Cloud, [set up a Cloud client](../connect.md#cloud)
and pass it to `sandbox.SetDefaultClient` first.

When an example uses `client` directly, use a client for the same environment.
For examples that start with an existing sandbox, get `box` with
`sandbox.GetSandbox(ctx, id)`. Check [feature availability](../cloud-vs-local.md)
for differences between local and Cloud.

## SDK topics

| SDK surface | Guide |
| --- | --- |
| `Client.Sandboxes`, `Sandbox`, `SandboxSpec` | [Lifecycle](lifecycle.md) and [environments](environments.md) |
| `Client.Kits`, `KitCommands` | [Kits and environments](environments.md) |
| `Cmd`, `Process`, `Attachment`, `Console` | [Processes and output](processes.md) |
| `Client.Volumes`, `Volume` | [Volumes](volumes.md) |
| `Sandbox.CreatePort`, `Port` | [Connectivity](connectivity.md) |
| `Client.Secrets`, `Secret` | [Secrets](secrets.md) |
| `Client.Features`, `Operation[T]` | [Deployment features and asynchronous operations](operations.md) |
| `Error`, `OperationError`, `ExitError` | [Troubleshooting](../troubleshooting.md) |

For operations without a typed Go method, such as transferring files, taking
snapshots, or scheduling work, see the [HTTP API reference](/reference/api/sandboxes/latest/).
