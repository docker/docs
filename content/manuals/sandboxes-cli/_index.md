---
title: Sandboxes CLI
description: Create and manage local and cloud sandboxes with the standalone sbx CLI. Docker Desktop isn't required.
keywords:
  - Docker Sandboxes
  - sbx CLI
  - AI coding agents
  - microVM
  - local sandboxes
  - cloud sandboxes
schema:
  type: CollectionPage
  about: sandboxes
  article: true
  itemList:
    source: grid
    name: Explore the docs
weight: 10
params:
  sidebar:
    group: AI and agents
grid:
  - title: "Agents"
    description: "Choose an agent and configure it for local sandboxes."
    link: /sandboxes-cli/agents/
    icon: terminal
  - title: "Workflows"
    description: "Use Git, local development tools, authentication, and automation in sandboxes."
    link: /sandboxes-cli/workflows/
    icon: code
  - title: "Configuration"
    description: "Manage credentials, project environments, GPU passthrough, and upstream proxies."
    link: /sandboxes-cli/configuration/
    icon: settings
  - title: "Integrations"
    description: "Connect editors and applications to a sandbox over SSH."
    link: /sandboxes-cli/integrations/
    icon: code
  - title: "MCP tools"
    description: "Select MCP servers at launch or attach one to a running sandbox."
    link: /sandboxes-cli/mcp-gateway/
    icon: box
  - title: "Kits"
    description: "Run a workload kit and add mixins with the CLI."
    link: /sandboxes-cli/use-kits/
    icon: box
  - title: "Architecture"
    description: "Understand microVM isolation, workspace mounting, and networking."
    link: /sandboxes/architecture/
    icon: book-open
  - title: "Security"
    description: "Review isolation, credential handling, and network policies."
    link: /sandboxes/security/
    icon: settings
  - title: "CLI reference"
    description: "Find commands and options for the `sbx` CLI."
    link: /reference/cli/sbx/
    icon: terminal
  - title: "Troubleshooting"
    description: "Diagnose common issues and find fixes."
    link: /sandboxes-cli/troubleshooting/
    icon: search
  - title: "FAQ"
    description: "Find answers about network requirements, telemetry, and local sandbox settings."
    link: /sandboxes-cli/faq/
    icon: book-open
---

Use `sbx` to launch a coding agent on your computer or in a cloud sandbox.
The CLI and local sandbox compute are free to use, including for commercial
work. For cloud compute, [choose sbx flex or sbx +](/manuals/sandboxes-web/signup.md#choose-a-plan).

For organizations with a governance subscription, administrators can
[manage network, filesystem, and MCP policies](../ai-governance/organization/_index.md)
for local sandboxes across developers' machines.

## Get started

[Install the CLI](install.md). To launch a coding agent,
[choose a model source](start.md). Cloud sandboxes and Docker AI Models
require you to [sign in](install.md#sign-in) first.

| Environment | Use it for | Start here |
| --- | --- | --- |
| Local sandboxes | Work with files and supported hardware on your machine | [Explore a local sandbox](get-started.md) |
| Cloud sandboxes | Run on Docker-managed compute without local virtualization | [Get started in the cloud](cloud/_index.md#get-started) |

The two environments have separate credentials, network policies, and lifecycle
controls. See [Compare local and cloud sandboxes](/manuals/sandboxes/local-and-cloud.md)
before adapting a workflow.

To create and manage local and cloud sandboxes from your application, see
[Sandboxes API and SDK](../sandboxes-api/_index.md).

## Explore the docs

For cloud-specific commands and settings, see [Cloud sandboxes](cloud/).

{{< grid >}}

## Feedback

To report a bug or request a feature, open an issue at
[github.com/docker/sbx-releases/issues](https://github.com/docker/sbx-releases/issues).
