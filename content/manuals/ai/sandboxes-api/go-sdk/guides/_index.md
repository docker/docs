---
title: Sandboxes Go SDK guides
linkTitle: Guides
description: Learn how to work with sandboxes using the Go SDK.
keywords: Docker Sandboxes, HTTP API, Go SDK
weight: 20
aliases:
  - /ai/sandboxes-api/guides/
---

Use these guides to choose how your application works with local and Cloud sandboxes. Start with [Get started](../get-started.md) for your first command, or [compare local and Cloud](../../cloud-vs-local.md) to see what each target supports.

Follow [Connect](../../connect.md) to set up a local or Cloud client. The snippets assume a configured `client` for the same target, a `ctx` with a deadline, and a sandbox handle named `box` when the task uses an existing sandbox. Obtain one with `client.Sandboxes.Get(ctx, id)`.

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

For tasks that combine SDK methods, see [Workflows](../workflows/_index.md).
