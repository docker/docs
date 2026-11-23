---
title: Use MCP tools in the web console
linkTitle: MCP tools
description: Connect a remote MCP server, authorize your account, and select its tools for a cloud sandbox.
keywords: docker sandboxes, mcp servers, mcp tools, authorization, remote url
weight: 30
aliases:
  - /agentic-platform/mcp/
  - /agentic-platform/guides/configure-mcp-tools/
---

Open **MCP** to connect a server that provides [tools for your agent](/manuals/sandboxes/mcp-tools.md).
You can select connected servers when launching cloud sandboxes from the console.

## Connect a predefined server

1. Open **MCP** and choose a predefined server.
2. Connect the server.
3. Authorize access if prompted.

## Add a server by URL

To connect a server that is not predefined:

1. Open **MCP** and find **Add a server**.
2. Enter a streamable HTTP MCP endpoint in **Remote MCP URL**.
3. Select **Add**. Public servers are ready immediately. For servers that
   require an account, authorize access after adding the server.

## Select tools for a sandbox

Select servers at launch. If you leave the selection empty, the cloud
sandbox starts without an MCP gateway.

1. Open the tools control in the sandbox launcher.
2. Select the server whose tools the agent needs. To connect a custom server
   directly from the launcher, enter its remote MCP URL and select **Connect**.
3. If prompted, sign in to the service and authorize access.
4. Launch the sandbox. In the agent's terminal, ask it to use one of the
   selected server's tools.

To use a different selection, launch another sandbox with the servers you need.

To control which hosts a cloud sandbox can contact directly, use
[network policies](policies.md). The console has no MCP-specific policy controls.

## Use tools from another client

After you connect a server, the **MCP** page shows your personal
[Docker MCP Enterprise Gateway](/manuals/mcp-gateway/_index.md) endpoint
under **MCP Gateway endpoint URL**. Use this URL to access your connected
servers from an external MCP client. Select **Add to your client**, choose your
client, and follow the connection and authorization instructions. Supported
options are Docker Sandboxes (SBX), Claude Code, Codex CLI, Cursor, VS Code,
and MCP Inspector. The first connection opens browser sign-in. There is no
token to copy.

Sign-in is confirmed only for the listed clients. Follow the instructions for
your client, including any exact flag or setting shown. Other clients may
fail sign-in with an error page that looks like a password problem.
