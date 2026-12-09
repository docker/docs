---
title: Sandboxes Go SDK guides
linkTitle: Guides
description: Learn how to work with sandboxes using the Go SDK.
keywords: Docker Sandboxes, HTTP API, Go SDK
weight: 20
aliases:
  - /ai/sandboxes-api/guides/
---

Start with the [Go quickstart](../get-started.md) if you need to run your first
command. The guides below build on that example, from configuring a sandbox
to collecting output or keeping files between runs.

| If you want to | Start here |
| --- | --- |
| Create, find, stop, restart, or delete a sandbox | [Sandbox lifecycle](lifecycle.md) |
| Choose a workload, compose kits, or set compute | [Kits and environments](environments.md) |
| Execute a command, collect output, or attach a terminal | [Processes and output](processes.md) |
| Keep files after a sandbox is deleted | [Volumes](volumes.md) |
| Reach a service or connect to a sandbox | [Connectivity](connectivity.md) |
| Scope credentials to a workload | [Secrets](secrets.md) |
| Apply a network policy or inspect a decision | [Network policies](network-policies.md) |
| Supply tools to a sandbox through MCP | [MCP gateway and servers](mcp.md) |
| Discover supported actions or wait for an API operation | [Deployment features and asynchronous operations](operations.md) |

## Follow the examples

Import the Go SDK as `sandbox` and pass a context such as `context.Background()`
as `ctx`. Package-level calls such as `sandbox.CreateSandbox` use the local
daemon by default. To run them in Cloud, [set up a Cloud client](../../connect.md#cloud)
and pass it to `sandbox.SetDefaultClient` before making calls.

If an example uses `client` directly, use a client for the same environment.
For examples that start with an existing sandbox, get `box` with
`sandbox.GetSandbox(ctx, id)`.

See [feature availability](../../cloud-vs-local.md) to compare local and Cloud
support, or browse the [workflows](../workflows/_index.md) for tasks that
combine several calls.
