---
title: API support for local and Cloud sandboxes
linkTitle: Feature availability
description: See which Sandboxes API features work on Cloud or with the local daemon.
keywords: Docker Sandboxes, Cloud, local daemon, API support
weight: 35
params:
  sidebar:
    group: Setup and support
---

You can use the same API paths to create a sandbox and run commands locally or
in Cloud. On your machine, connect to the daemon's Unix socket or named pipe
and use its Docker sign-in. For Cloud, send a bearer token. Use sandbox IDs,
process IDs, and volumes where you created them.

## Feature matrix

Local support refers to the experimental Runtime backend. Where the table
says Varies, check your daemon build, Cloud deployment, or account.

| Feature | Local | Cloud |
| --- | :---: | :---: |
| [Sandbox lifecycle](go-sdk/guides/lifecycle.md) | Yes | Yes |
| [Kits, environment, and compute](go-sdk/guides/environments.md) | Yes | Yes |
| [Commands, output, and terminals](go-sdk/guides/processes.md) | Yes | Yes |
| [Operations and events](go-sdk/guides/operations.md) | Yes | Yes |
| [TCP port publishing](go-sdk/guides/connectivity.md#publish-a-tcp-port) | Yes | Yes |
| [Managed volumes](go-sdk/guides/volumes.md) | Varies | Yes |
| [Stored secrets and approved domains](go-sdk/guides/secrets.md) | Yes | Yes |
| Account policy management | Varies | Yes |
| Host-path mounts over HTTP | Yes | No |
| Sandbox updates and deadlines | No | Yes |
| [Transfer files](/reference/api/sandboxes/latest/operations/getSandboxFileContent/) or [archives](/reference/api/sandboxes/latest/operations/importSandboxFiles/) | No | Yes |
| [Capture](/reference/api/sandboxes/latest/operations/createSnapshot/) or [restore snapshots](/reference/api/sandboxes/latest/operations/restoreSnapshot/) and [manage images](/reference/api/sandboxes/latest/operations/listImages/) | No | Yes |
| Issue [endpoint tokens](/reference/api/sandboxes/latest/operations/createEndpointToken/) or [SSH certificates](/reference/api/sandboxes/latest/operations/createSshCertificate/) | No | Yes |
| [Attach network policies](go-sdk/guides/network-policies.md) or inspect rules and logs | No | Yes |
| [Use managed MCP gateways](go-sdk/guides/mcp.md) | No | Varies |
| [Schedule work](/reference/api/sandboxes/latest/operations/listSchedules/) | No | Varies |
| [Exchange an identity token](/reference/api/sandboxes/latest/operations/exchangeIdentity/) | No | Varies |
| Create a sandbox-owned inline secret | No | Varies |
{aria-label="Sandboxes API feature availability on the local daemon and in Cloud"}

## Deployment differences

- Both targets can create, list, read, start, stop, and delete sandboxes. Cloud
  also supports sandbox updates and timeout actions.
- A published port is available on the local host or in Cloud, depending on
  where the sandbox runs.
- The local daemon accepts the Linux architecture of its runtime and supports
  the interrupt, terminate, and kill process signals.
- Renewing a local sandbox's timeout returns the sandbox with its original
  lifetime.
- The local daemon supports token and custom secrets. Secret deletion depends
  on the daemon build.
- Some daemon builds forward account policy management to Cloud.

## Check your target

See [Setup](connect.md) for prerequisites for each target.

To check a specific action, call `client.Features.Get(ctx)` in Go or
[Get deployment features](/reference/api/sandboxes/latest/operations/getFeatures/)
over HTTP. Look up the action by name to see whether it is available and
which inputs and limits apply.
