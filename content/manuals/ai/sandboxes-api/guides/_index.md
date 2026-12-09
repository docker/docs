---
title: Sandbox API and SDK guides
linkTitle: Guides
description: Learn how to work with sandboxes using the HTTP API and Go SDK.
keywords: Docker Sandboxes, HTTP API, Go SDK
weight: 20
---

Use these guides to choose how your application works with local and Cloud sandboxes. Start with [Get started](../get-started.md) for your first command, or [compare local and Cloud](../cloud-vs-local.md) to see what each target supports.

For local curl requests, set `SANDBOX_SOCKET`. For Cloud, set `DOCKER_API_TOKEN`. See [Connect](../connect.md) for both. Go snippets assume a configured `client` for the same target, a `ctx` with a deadline, and a sandbox handle named `box` when the task uses an existing sandbox. Obtain one with `client.Sandboxes.Get(ctx, id)`.

| If you want to | Start here |
| --- | --- |
| Create, find, stop, restart, or delete a sandbox | [Sandbox lifecycle](lifecycle.md) |
| Choose a workload, compose kits, or set compute | [Kits and environments](environments.md) |
| Execute a command, collect output, or attach a terminal | [Processes and output](processes.md) |
| Copy files in and out of a running sandbox | [Files](files.md) |
| Keep files after a sandbox is deleted | [Volumes](volumes.md) |
| Capture state or prepare an image for future sandboxes | [Snapshots and images](snapshots-images.md) |
| Reach a service or connect to a sandbox | [Connectivity](connectivity.md) |
| Scope credentials to a workload | [Secrets](secrets.md) |
| Apply a network policy or inspect a decision | [Network policies](network-policies.md) |
| Supply tools to a sandbox through MCP | [MCP gateway and servers](mcp.md) |
| Run a job on a schedule or on demand | [Schedules](schedules.md) |
| Discover supported actions or wait for an API operation | [Deployment features and asynchronous operations](operations.md) |

Use the [HTTP reference](/reference/api/sandboxes/latest/) for request and response schemas. For tasks that combine multiple API operations, see [Workflows](../workflows/_index.md).
