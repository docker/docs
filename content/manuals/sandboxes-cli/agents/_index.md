---
title: Supported agents
linkTitle: Agents
weight: 40
description: AI coding agents supported by Docker Sandboxes.
keywords: docker sandboxes, ai agents, claude code, codex, cursor, devin
aliases:
  - /ai/sandboxes/agents/
---

Choose a [model source](/manuals/sandboxes/models.md) for your
coding agent, then follow its guide for setup and usage. Docker Sandboxes
supports the following workloads in local sandboxes:

- [Antigravity](antigravity/)
- [Claude Code](claude-code/)
- [Codex](codex/)
- [Copilot](copilot/)
- [Cursor](cursor/)
- [Devin](devin/)
- [Docker Agent](docker-agent/)
- [Droid](droid/)
- [Kiro](kiro/)
- [OpenCode](opencode/)
- [Shell](shell/) — agent-less sandbox for manual setup or testing

## What's included

The built-in sandboxes use Debian 13 Docker Hardened Images and run as a
non-root `agent` user with sudo access.
They include:

- Git and GitHub CLI (`gh`)
- Docker Engine, Docker CLI, Compose, and Buildx
- Common command-line tools, including curl, jq, ripgrep, make, and SSH

Language runtimes and package managers vary by workload. Some workloads also
include Python, pip, and uv. For full package lists and image configuration,
see each image's definition in the public
[DHI catalog](https://github.com/docker-hardened-images/catalog/tree/main/image).

Add the tools your project needs with
[mixins](../use-kits.md#add-mixins) or install them inside the sandbox.

To pre-install tools or customize an agent's environment, see
[Customize](/manuals/sandboxes/kits/_index.md).
