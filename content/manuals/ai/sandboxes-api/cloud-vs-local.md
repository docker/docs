---
title: API support for local and Cloud sandboxes
linkTitle: Local and Cloud API support
description: See which Sandboxes API features work on Cloud or with the local daemon.
keywords: Docker Sandboxes, Cloud, local daemon, API support
weight: 35
params:
  sidebar:
    group: Setup and support
---

Local and Cloud sandboxes share the same API paths for basic operations.
Local requests use the daemon's Unix socket or named pipe and rely on its
Docker sign-in. Cloud requests use a bearer token. Sandbox IDs, process IDs,
and managed volumes belong to the target that created them.

## Available on both targets

- [Manage a sandbox's lifecycle](go-sdk/guides/lifecycle.md). Create, list, read,
  stop, start, and delete sandboxes.
- [Choose an environment](go-sdk/guides/environments.md). Resolve kits and
  configure the workload's environment, CPU, and memory.
- [Run commands and collect output](go-sdk/guides/processes.md). Run a short
  command, start a background process, read retained output, send a signal, or
  attach to a terminal.
- [Track asynchronous work](go-sdk/guides/operations.md). Poll operations or
  follow their events.
- [Publish TCP ports](go-sdk/guides/connectivity.md#publish-a-tcp-port). The port
  is published on the local host or in Cloud, depending on the target.
- [Attach managed volumes](go-sdk/guides/volumes.md) when the target supports
  volume management and attachment.
- [Use secrets](go-sdk/guides/secrets.md). Store a secret, manage approved
  domains, and bind a stored secret when creating a sandbox.

## Cloud-only operations

- Update a sandbox, set a deadline and timeout action, or extend its deadline.
- [Upload or download files](/reference/api/sandboxes/latest/operations/getSandboxFileContent/)
  and [import or export archives](/reference/api/sandboxes/latest/operations/importSandboxFiles/).
- [Capture snapshots](/reference/api/sandboxes/latest/operations/createSnapshot/),
  [restore them](/reference/api/sandboxes/latest/operations/restoreSnapshot/),
  and [manage images](/reference/api/sandboxes/latest/operations/listImages/).
- Issue [endpoint tokens](/reference/api/sandboxes/latest/operations/createEndpointToken/)
  and [SSH certificates](/reference/api/sandboxes/latest/operations/createSshCertificate/).
- [Attach network policies](go-sdk/guides/network-policies.md) at creation,
  inspect effective rules, and read decision logs.
- Use [managed MCP gateways](go-sdk/guides/mcp.md),
  [schedule work](/reference/api/sandboxes/latest/operations/listSchedules/),
  and [exchange identity tokens](/reference/api/sandboxes/latest/operations/exchangeIdentity/).
- Create sandbox-owned inline secrets where the deployment supports them.

## Local-only features

Mount paths from your machine when creating a sandbox over HTTP. For data you
want to reuse across sandboxes with Go, use managed volumes where supported.

### Local daemon differences

- The daemon accepts the Linux architecture of its runtime and supports the
  interrupt, terminate, and kill process signals.
- Renewing a local sandbox's timeout returns the sandbox with its original
  lifetime.
- The daemon supports token and custom secrets. Secret deletion depends on
  the daemon build.
- Some daemon builds forward account policy management to Cloud.

## Check your target

The local capabilities above assume the experimental Runtime backend. See
[Local and Cloud setup](connect.md) for the prerequisites. Cloud availability
depends on the deployment and your account.

Use `client.Features.Get(ctx)` in Go or call
[Get deployment features](/reference/api/sandboxes/latest/operations/getFeatures/)
over HTTP. Inspect the action by name for availability, supported inputs,
and limits.
