---
title: MCP gateway and servers
linkTitle: MCP gateway
description: Provision a sandbox MCP gateway and attach remote catalog servers.
keywords: Docker Sandboxes, MCP, gateway, remote servers, Go SDK
weight: 100
aliases:
  - /ai/sandboxes-api/guides/mcp/
---

Select the [Cloud connection](../../connect.md#cloud) for the examples on this page. Use a managed MCP gateway to make tools available to a workload. A sandbox gateway has its own lifecycle. A registered account server has its own configuration and sign-in state. Attaching a catalog server to a sandbox does not sign the account in to it.

## Start a sandbox with a managed gateway

Choose the Docker MCP Catalog ID of a remote server as `MCP_SERVER`. Verify account and deployment support before creating the sandbox. The API can require a stored Docker identity for MCP use.

```go
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithMCPServers(os.Getenv("MCP_SERVER")),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

The SDK also accepts `WithMCPServers()` to request an empty gateway where supported.

Use the HTTP reference to [inspect an existing gateway](/reference/api/sandboxes/latest/operations/getMcpGateway/), [attach a server](/reference/api/sandboxes/latest/operations/attachMcpServer/), or [manage account servers](/reference/api/sandboxes/latest/operations/listMcpServers/).
