---
title: Docker Sandboxes Go SDK
linkTitle: Go SDK
description: Install the Go SDK and find examples for working with Docker Sandboxes.
keywords: Docker Sandboxes, Go SDK, module, API reference
weight: 10
---

The Go SDK gives your application a way to run commands and manage sandboxes
on your machine or in Cloud. [Run your first command](get-started.md) to try it
locally, then use the guides below to adapt the example to your application.

## Install the Go SDK

With Go 1.27 or later, run this command from your module directory.

```bash
go get github.com/docker/sandbox-sdk/go
```

The [SDK README](https://github.com/docker/sandbox-sdk/tree/main/go) covers client
options. The [example programs](https://github.com/docker/sandbox-sdk/tree/main/examples/go)
show how to run commands and attach a terminal.

The SDK uses the local daemon by default. To work in Cloud, create a client
with `NewCloudClient` and pass your credentials. The [setup guide](../connect.md)
covers both connections, and [feature availability](../cloud-vs-local.md) shows
what each one supports.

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

For operations without a typed Go method, such as transferring files, taking
snapshots, or scheduling work, see the [HTTP API reference](/reference/api/sandboxes/latest/).
