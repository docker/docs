---
title: MCP gateway and servers
linkTitle: MCP gateway
description: Provision a sandbox MCP gateway and attach remote catalog servers.
keywords: Docker Sandboxes, MCP, gateway, remote servers, Go SDK
weight: 100
---

Select the [Cloud connection](../connect.md#cloud) for the examples on this page. Use a managed MCP gateway to make tools available to a workload. A sandbox gateway has its own lifecycle. A registered account server has its own configuration and sign-in state. Attaching a catalog server to a sandbox does not sign the account in to it.

## Start a sandbox with a managed gateway

Choose the Docker MCP Catalog ID of a remote server as `MCP_SERVER`. Verify account and deployment support before creating the sandbox. The API can require a stored Docker identity for MCP use.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
box, err := client.Sandboxes.Create(ctx, "",
    sandbox.WithMCPServers(os.Getenv("MCP_SERVER")),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

The SDK also accepts `WithMCPServers()` to request an empty gateway where supported.

{{< /tab >}}
{{< tab name="curl" >}}

```bash
jq -n --arg server "$MCP_SERVER" '{mcp:{servers:[$server]}}' |
  curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- "https://public-api.docker.com/v0/sandboxes"
```

{{< /tab >}}
{{< /tabs >}}

## Inspect or extend the gateway

Read the sandbox gateway and check its status and attached servers:

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/mcp-gateway" | jq '{status, servers}'
```

Attach an eligible catalog server to an existing gateway:

```bash
jq -n --arg server "$MCP_SERVER" '{server:$server}' |
  curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- \
    "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/mcp-gateway/servers"
```

Use the account MCP-server operations for account-level registration and management. The Go SDK exposes gateway configuration at sandbox creation. Gateway inspection, server attachment, and account-server management use HTTP.

## HTTP operation reference

- [Get the MCP gateway of a sandbox](/reference/api/sandboxes/latest/operations/getMcpGateway/)
- [Attach an MCP server to the sandbox gateway](/reference/api/sandboxes/latest/operations/attachMcpServer/)
- [List the MCP servers of the account](/reference/api/sandboxes/latest/operations/listMcpServers/)
- [Add a remote MCP server to the account](/reference/api/sandboxes/latest/operations/createMcpServer/)
- [Get an MCP server of the account](/reference/api/sandboxes/latest/operations/getMcpServer/)
- [Update an MCP server of the account](/reference/api/sandboxes/latest/operations/updateMcpServer/)
- [Remove an MCP server from the account](/reference/api/sandboxes/latest/operations/deleteMcpServer/)
