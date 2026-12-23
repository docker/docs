---
title: Docker Sandboxes web console
linkTitle: Web console
description: Launch a cloud sandbox in your browser and use its terminal to work with your agent.
keywords: docker sandboxes, agents, kits, sandboxes, mcp, secrets, network policies
weight: 5
params:
  sidebar:
    group: AI and agents
grid:
  - title: Sign up
    description: Activate cloud access and review billing.
    icon: credit-card
    link: /sandboxes-web/signup/
  - title: Launch an agent
    description: Choose an agent, model provider, and cloud compute size.
    icon: rocket
    link: /sandboxes-web/start/
  - title: Kits
    description: Find a kit or run your own public kit.
    icon: box
    link: /sandboxes-web/kits/
  - title: Sandboxes
    description: Access, pause, resume, and delete your sandboxes.
    icon: terminal
    link: /sandboxes-web/sandboxes/
  - title: Guides
    description: Share an app, develop remotely, or continue local work in the cloud.
    icon: terminal
    link: /sandboxes-web/guides/
  - title: Schedules
    description: Run recurring tasks in a fresh sandbox.
    icon: clock
    link: /sandboxes-web/schedules/
  - title: Triggers
    description: Run tasks when GitHub or another service sends a webhook.
    icon: zap
    link: /sandboxes-web/triggers/
  - title: MCP
    description: Connect predefined or custom MCP servers.
    icon: cpu
    link: /sandboxes-web/mcp/
  - title: Secrets
    description: Manage model provider and service credentials.
    icon: key
    link: /sandboxes-web/secrets/
  - title: Policies
    description: Control outbound network access from sandboxes.
    icon: shield-check
    link: /sandboxes-web/policies/
  - title: FAQ
    description: Find answers about the launcher, private kits, policies, and retention.
    icon: circle-help
    link: /sandboxes-web/faq/
aliases:
  - /agentic-platform/
---

Use the web console to launch a cloud sandbox and work with the agent from
your browser. When you close the tab, the sandbox can keep running. Open
**Sandboxes** to return to the session or restore a paused sandbox.

If this is your first cloud sandbox, [choose a plan](signup.md#choose-a-plan).
Then [launch an agent](start.md) or [explore a sample project](guides/sample-project.md)
with an agent or a shell.

You can reuse these settings across sandboxes:

- [MCP](/manuals/sandboxes-web/mcp.md) connects external tools.
- [Secrets](/manuals/sandboxes-web/secrets.md) provide credentials to
  your agent. The web console has its own saved secrets. Credentials saved
  with the cloud CLI don't appear in the launcher.
- [Network policies](/manuals/sandboxes-web/policies.md) control
  which hosts and services a sandbox can reach.

To work from a terminal on your computer, use the CLI for
[cloud](../sandboxes-cli/cloud/_index.md) or [local sandboxes](../sandboxes-cli/get-started.md).

## Explore the docs

{{< grid >}}
