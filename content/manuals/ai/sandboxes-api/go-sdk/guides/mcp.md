---
title: MCP gateway and servers
linkTitle: MCP gateway
description: Provision a sandbox MCP gateway and attach remote catalog servers.
keywords: Docker Sandboxes, MCP, gateway, remote servers, Go SDK
weight: 100
aliases:
  - /ai/sandboxes-api/guides/mcp/
---

A managed Model Context Protocol (MCP) gateway gives a Cloud sandbox access
to tools from remote servers. The gateway belongs to the sandbox. A server
registered to your account keeps its own configuration and sign-in state,
so sign in to the server separately if it requires authentication.

## Start a sandbox with a managed gateway

[Connect to Cloud](../../connect.md#cloud) and check that your account and
deployment support MCP. Then choose a remote server ID from the Docker MCP
Catalog, such as `notion-remote`. Some operations require a
[stored Docker identity](../../authentication.md#http-api).

```go
box, err := sandbox.CreateSandbox(ctx, sandbox.WithMCPServers("notion-remote"))
if err != nil {
    return err
}
fmt.Println(box.ID())
```

Call `WithMCPServers()` without arguments to request an empty gateway where
supported. To [inspect a gateway](/reference/api/sandboxes/latest/operations/getMcpGateway/),
[attach another server](/reference/api/sandboxes/latest/operations/attachMcpServer/),
or [manage account servers](/reference/api/sandboxes/latest/operations/listMcpServers/),
use the HTTP API.
