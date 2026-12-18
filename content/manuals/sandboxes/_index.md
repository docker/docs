---
title: Docker Sandboxes
description: Run coding agents in isolated microVMs on your machine or in the cloud. Control which files, credentials, and network destinations your agent can use.
keywords: docker sandboxes, coding agents, local sandboxes, cloud sandboxes, inference, kits
grid:
  - title: Models and inference
    description: Use Docker AI Models with inference credits or connect your own model provider.
    link: /sandboxes/models/
    icon: cpu
  - title: Local and cloud
    description: Choose where to run your agent based on the project files, hardware, and compute it needs.
    link: /sandboxes/local-and-cloud/
    icon: cloud
  - title: Workspaces and files
    description: Share a directory, give the agent a private Git clone, or keep files inside the sandbox.
    link: /sandboxes/workspaces/
    icon: folder
  - title: Sandbox lifecycle
    description: Find out when your agent keeps working after you disconnect and which files survive sandbox removal.
    link: /sandboxes/lifecycle/
    icon: clock
  - title: Kits
    description: Package an agent with tools such as a browser test runner and share that setup with your team.
    link: /sandboxes/kits/
    icon: box
  - title: Credentials and secrets
    description: Give an agent access to a private repository or an internal API. Learn how the sandbox supplies credentials to those services.
    link: /sandboxes/credentials/
    icon: key
  - title: Network access
    description: Find out which services an agent can reach and why a connection might be blocked.
    link: /sandboxes/network-access/
    icon: cloud
  - title: Security model
    description: Explore what a local sandbox isolates and what you share with the agent.
    link: /sandboxes/security/
    icon: shield-check
  - title: Sandbox governance
    description: Set rules for the network destinations and tools your agents can access. Explore policy and auditing for your organization.
    link: /ai-governance/
    icon: shield-check
interfaces:
  - title: CLI
    description: Launch an agent from your terminal and manage local and cloud sandboxes with sbx.
    link: /sandboxes-cli/
    icon: terminal
  - title: Web console
    description: Work with an agent in your browser. Automate cloud sandbox tasks with schedules and webhook triggers.
    link: /sandboxes-web/
    icon: monitor
  - title: API and SDK
    description: Create local and cloud sandboxes and run commands from your application.
    link: /sandboxes-api/
    icon: code
aliases:
  - /ai/sandboxes/
---

A coding agent can edit files, install software, and run commands on your
behalf. Docker Sandboxes gives the agent a separate environment for that
work, so you can control which files and services the agent can access.

Each sandbox runs in a lightweight virtual machine (microVM) with its own
filesystem. Tools the agent installs stay inside the sandbox. When you
[share a project directory](workspaces.md), you and the agent work on the
same files, so you can review changes in your editor as the agent makes them.

Run a sandbox on your computer or in the cloud, where the agent can keep
working while your computer is offline. Use a familiar coding agent or
[package your own](kits/_index.md). You can connect your existing model
provider or use [Docker AI Models](models.md) with inference credits from
your Docker Sandboxes plan.

{{< button text="Run your first sandbox" url="get-started.md" >}}

## Explore Docker Sandboxes

{{< grid >}}

## Choose an interface

{{< grid items="interfaces" >}}
