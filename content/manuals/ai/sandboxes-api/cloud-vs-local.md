---
title: Compare Cloud and local API support
linkTitle: Cloud versus local
description: See which Sandboxes API features work on Cloud or with the local daemon.
keywords: Docker Sandboxes, Cloud, local daemon, API support
weight: 35
---

Use the same API paths for shared operations such as creating a sandbox and
running a command. [Connect](connect.md) to the target that owns the resource.
The Cloud API uses a bearer token. Local calls go through the daemon's Unix
socket or named pipe and rely on the daemon's Docker sign-in. Sandbox IDs,
process IDs, and managed volumes belong to the target that created them.

## Compare API support

The local column assumes the experimental Runtime backend. Use
`GET /v0/features` to check the actions your version serves. Cloud support
depends on the deployment and your account.

| Feature | Cloud | Local daemon |
| --- | --- | --- |
| [Sandbox lifecycle](go-sdk/guides/lifecycle.md) | Create, list, read, update, stop, start, and delete. Set a deadline and timeout action, or renew the deadline. | Create, list, read, stop, start, and delete. Renewing a timeout returns the sandbox without changing its lifetime. |
| [Kits and environments](go-sdk/guides/environments.md) | Resolve kits and set the workload environment and supported compute configuration. | Resolve kits and set the workload environment, CPU, and memory. The daemon accepts the Linux architecture of its runtime. |
| [Processes and output](go-sdk/guides/processes.md) | Run commands, start background processes, read retained output, signal a process, and attach over WebSocket. | Supports the same workflows. The local daemon accepts interrupt, terminate, and kill signals. |
| [Operations and events](go-sdk/guides/operations.md) | Poll asynchronous operations or follow operation events. | Poll asynchronous operations or follow operation events. |
| [TCP ports](go-sdk/guides/connectivity.md#publish-a-tcp-port) | Publish and inspect a port on the hosted deployment. | Publish and inspect a port on the local host. |
| [Endpoint tokens and SSH certificates](/reference/api/sandboxes/latest/operations/createEndpointToken/) | Issue Cloud endpoint tokens and SSH certificates. | Cloud API only. |
| Host-path mounts | Use [file transfers](/reference/api/sandboxes/latest/operations/getSandboxFileContent/) or managed volumes for sandbox data. | Mount paths on the local host when creating a sandbox over HTTP. The Go SDK exposes managed volume bindings. |
| [Managed volumes](go-sdk/guides/volumes.md) | Manage volumes and bind them to paths declared by a kit. | Manage and bind volumes when the daemon's backend serves the relevant volume actions. |
| [File transfers and tar archives](/reference/api/sandboxes/latest/operations/getSandboxFileContent/) | Upload or download a file, or import and export a tar archive. | Cloud API only. Use a host-path mount to work with local files. |
| [Snapshots](/reference/api/sandboxes/latest/operations/createSnapshot/) and [images](/reference/api/sandboxes/latest/operations/createImage/) | Capture and restore a sandbox, and manage image resources. | Cloud API only. For work that persists in the same sandbox, see [Save agent state](go-sdk/workflows/save-agent-state.md). |
| [Secrets](go-sdk/guides/secrets.md) | Manage secrets and approved domains. Bind a stored secret or create a sandbox-owned inline secret where supported. | Create token and custom secrets, read and list secrets, and manage approved domains. Bind stored secrets at creation. Secret deletion also works on daemon builds that advertise it. |
| [Network policy and logs](go-sdk/guides/network-policies.md) | Manage and attach account policies, and inspect effective sandbox policy and decision logs where supported. | Some daemon builds forward account policy management to Cloud. Policy attachment at sandbox creation, effective policy reads, and decision logs use the Cloud API. |
| [MCP gateway and servers](go-sdk/guides/mcp.md), [schedules](/reference/api/sandboxes/latest/operations/listSchedules/), and [identity exchange](/reference/api/sandboxes/latest/operations/exchangeIdentity/) | Available where the deployment serves the corresponding actions. | Cloud API only. |

## Check a target before using a feature

Use `client.Features.Get(ctx)` in Go or call
[Get deployment features](/reference/api/sandboxes/latest/operations/getFeatures/)
over HTTP. Inspect the action by name to check availability, supported
inputs, and limits.
