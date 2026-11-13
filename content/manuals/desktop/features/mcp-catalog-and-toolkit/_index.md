---
url: /ai/mcp-catalog-and-toolkit/
title: Docker MCP Catalog and Toolkit
linkTitle: MCP Catalog and Toolkit
sitemap: false
cascade:
  sitemap: false
params:
  sidebar:
    badge:
      color: blue
      text: Beta
weight: 110
description: Learn about Docker's MCP catalog on Docker Hub
keywords: Docker, ai, mcp servers, ai agents, extension, docker desktop, llm, docker hub
grid:
  - title: Get started with MCP Toolkit
    description: Learn how to quickly install and use the MCP Toolkit to set up servers and clients.
    icon: zoom-in
    link: /ai/mcp-catalog-and-toolkit/get-started/
  - title: MCP Catalog
    description: Browse Docker's curated collection of verified MCP servers
    icon: globe
    link: /ai/mcp-catalog-and-toolkit/catalog/
  - title: MCP Profiles
    description: Organize servers into profiles for different projects and share configurations
    icon: folder
    link: /ai/mcp-catalog-and-toolkit/profiles/
  - title: MCP Toolkit
    description: Use Docker Desktop's UI to discover, configure, and manage MCP servers
    icon: /icons/toolkit.svg
    link: /ai/mcp-catalog-and-toolkit/toolkit/
  - title: MCP Gateway
    description: Use the CLI and Gateway to run MCP servers with custom configurations
    icon: cpu
    link: /ai/mcp-catalog-and-toolkit/mcp-gateway/
  - title: Dynamic MCP
    description: Discover and add MCP servers on-demand using natural language. This feature is experimental.
    icon: search
    link: /ai/mcp-catalog-and-toolkit/dynamic-mcp/
  - title: Security FAQs
    description: Common questions about MCP security, credentials, and server verification
    icon: shield-check
    link: /ai/mcp-catalog-and-toolkit/faqs/
  - title: CLI reference
    description: Find MCP commands and options for managing servers, clients, profiles, and catalogs.
    icon: terminal
    link: /reference/cli/docker/mcp/
---

{{< summary-bar feature_name="Docker MCP Catalog and Toolkit" >}}

> [!NOTE]
> For a Docker-hosted or self-hosted gateway with a web console for publishing
> servers and managing team access, see [MCP Gateway](/manuals/ai/mcp-gateway/_index.md).

[Model Context Protocol](https://modelcontextprotocol.io/introduction) (MCP) is
an open protocol that standardizes how AI applications access external tools
and data sources. By connecting LLMs to local development tools, databases,
APIs, and other resources, MCP extends their capabilities beyond their base
training.

The challenge is that running MCP servers locally creates operational friction.
Each server requires separate installation and configuration for every
application you use. You run untrusted code directly on your machine, manage
updates manually, and troubleshoot dependency conflicts yourself. Configure a
GitHub server for Claude, then configure it again for Cursor, and so on. Each
time you manage credentials, permissions, and environment setup.

## Docker MCP features

The [MCP Toolkit](/ai/mcp-catalog-and-toolkit/toolkit/) and [MCP
Gateway](/ai/mcp-catalog-and-toolkit/mcp-gateway/) solve these challenges
through centralized management. Instead of configuring each server for every AI
application separately, you set things up once and connect all your clients to
it. The workflow centers on three concepts: catalogs, profiles, and clients.

![MCP overview](./images/mcp_toolkit.avif)

[Catalogs](/ai/mcp-catalog-and-toolkit/catalog/) are curated collections of
MCP servers. The Docker MCP Catalog provides 300+ verified servers packaged as
container images with versioning, provenance, and security updates. Organizations
can create [custom
catalogs](/ai/mcp-catalog-and-toolkit/catalog/#custom-catalogs) with approved
servers for their teams.

[Profiles](/ai/mcp-catalog-and-toolkit/profiles/) organize servers into named
collections for different projects. Your "web-dev" profile might use GitHub and
Playwright; your "backend" profile, database tools. Profiles support both
containerized servers from catalogs and remote MCP servers. Configure a profile
once, then share it across clients or with your team.

Clients are the AI applications that connect to your profiles. Claude Code,
Cursor, Zed, and others connect through the MCP Gateway, which routes requests
to the right server and handles authentication and lifecycle management.

> [!NOTE]
> MCP Gateway as part of Docker AI Governance is an invite-only feature. [Contact Docker Sales](https://www.docker.com/pricing/contact-sales/) to learn more.

## Explore the docs

{{< grid >}}
