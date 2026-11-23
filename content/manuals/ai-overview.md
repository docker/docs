---
title: Docker AI overview
linkTitle: Overview
description: Docker's AI tools help you build, run, and manage AI-powered applications and workflows.
weight: 1
keywords: docker, ai, gordon, docker agent, sandboxes, governance, web console, model runner, mcp
params:
  sidebar:
    group: AI and agents
grid:
  - title: "Docker Sandboxes"
    description: "Run coding agents in isolation on your computer or in the cloud."
    link: /sandboxes/
    icon: terminal
  - title: "Sandboxes API and SDK"
    description: "Create and manage local and cloud sandboxes from your applications."
    link: /sandboxes-api/
    icon: code
  - title: "AI governance"
    description: "Control sandbox access and audit actions with `sbx policy` and Docker Home."
    link: /ai-governance/
    icon: settings
  - title: "Docker Sandboxes web console"
    description: "Launch a cloud sandbox and work with your agent in the browser."
    link: /sandboxes-web/
    icon: cloud
  - title: "Gordon"
    description: "Get AI help with Docker tasks in Docker Desktop or with `docker ai`."
    link: /ai/gordon/
    icon: terminal
  - title: "Model Runner"
    description: "Run AI models locally with an OpenAI-compatible API and `docker model`."
    link: /ai/model-runner/
    icon: box
  - title: "Docker MCP Enterprise Gateway"
    description: "Connect AI clients to shared sets of MCP servers through a web console."
    link: /mcp-gateway/
    icon: box
  - title: "MCP Catalog and Toolkit"
    description: "Connect AI tools to external services through MCP and `docker mcp`."
    link: /ai/mcp-catalog-and-toolkit/
    icon: box
  - title: "Docker Agent"
    description: "Build and orchestrate custom agent teams with `docker agent`."
    link: /ai/docker-agent/
    icon: code
  - title: "Docker Skills"
    description: "Give compatible coding agents guidance for Docker tasks."
    link: /ai/skills/
    icon: book-open
---

Docker provides tools for working with AI across your development workflow.
Each tool serves a different purpose.

## Which tool do I need?

{{< grid >}}

## How these tools relate

**Gordon** is Docker's built-in AI assistant. It helps with Docker-specific
tasks like debugging containers, writing Dockerfiles, and managing images. You
interact with it through Docker Desktop or the `docker ai` command.

**Docker Agent** is an open-source framework for defining teams of AI agents
in YAML. You configure agents with specific roles, models, and tools, then
run them from your terminal. Docker Agent is a general-purpose agent runtime,
not specific to Docker tasks.

**Docker Skills** are Docker's official, open-source instructions for compatible
coding agents working on Docker tasks. Install them through your agent's
supported method; they can also be used by Docker Agent and agents running in
Docker Sandboxes. Browse the [Docker Skills
catalog](https://github.com/docker/skills#readme) for current guidance.

Docker Sandboxes provides isolated environments for running coding agents
[locally](./sandboxes-cli/get-started.md) or
[in the cloud](./sandboxes-cli/cloud/_index.md). For a supported coding agent,
use your own model provider or [Docker AI Models](./sandboxes/models.md)
with your Docker account's prepaid inference balance. Agent configuration and supported
features differ between local and cloud sandboxes.

In the [Docker Sandboxes web console](/manuals/sandboxes-web/_index.md),
you can launch a cloud sandbox, configure its tools and network access, and
work in its terminal. The same [Docker Sandboxes plan](/manuals/sandboxes-web/signup.md#choose-a-plan)
covers cloud compute and Docker inference in the CLI and the web console.

**Model Runner** lets you run LLMs locally. Other tools like Docker Agent can
use Model Runner as a model provider.

Docker MCP Enterprise Gateway connects AI clients to a selection of MCP servers
through one endpoint. Use its web console to publish servers, create gateways,
and manage team access.
