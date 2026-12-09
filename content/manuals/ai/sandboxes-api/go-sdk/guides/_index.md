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

The snippets assume you imported the SDK as `sandbox` and have a context `ctx`,
such as `context.Background()`. Package-level functions such as
`sandbox.CreateSandbox` use the local daemon by default.

To use those functions with Cloud, follow [Setup](../../connect.md#cloud) and
pass your Cloud client to `sandbox.SetDefaultClient` first. Where a snippet
uses `client` directly, use a client for the same target. If a snippet assumes
an existing sandbox named `box`, get it with `sandbox.GetSandbox(ctx, id)`.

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
