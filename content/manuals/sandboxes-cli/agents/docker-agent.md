---
title: Docker Agent
weight: 50
description: |
  Use Docker Agent in Docker Sandboxes with multi-provider authentication
  supporting OpenAI, Anthropic, and more.
keywords: docker sandboxes, docker agent, openai, anthropic, sbx
aliases:
  - /ai/sandboxes/agents/docker-agent/
---

{{% include "sandboxes-local-scope.md" %}}

Official documentation: [Docker Agent](/manuals/ai/docker-agent/_index.md)

## Quick start

Create a sandbox and run Docker Agent for a project directory:

```console
$ sbx run docker-agent ~/my-project
```

`sbx run docker-agent` defaults the workspace to the current directory, so you
can run it from inside your project.

To create a [mountless sandbox](../usage.md#choose-a-workspace), use
`sbx create` without a workspace path, then attach by name.

## Authentication

Docker Agent supports multiple providers. Store keys for the providers you want
to use with [stored secrets](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret):

```console
$ sbx secret set openai
$ sbx secret set anthropic
$ sbx secret set google
$ sbx secret set xai
$ sbx secret set nebius
$ sbx secret set mistral
$ sbx secret set openrouter
```

You only need to configure the providers you want to use. Docker Agent detects
available credentials and routes requests to the appropriate provider.

## Configuration

Sandboxes don't pick up user-level configuration from your host. Only
project-level configuration in the working directory is available inside the
sandbox. See
[Why doesn't the sandbox use my user-level agent configuration?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)
for workarounds.

### Default startup command

Without extra args, the sandbox runs:

```text
docker-agent run --yolo
```

To pass flags, prompts, or configuration files, see
[Pass arguments to an agent](../usage.md#pass-arguments-to-an-agent).

## Base image

The sandbox uses `docker/sandbox-templates:docker-agent`. See
[Base images](/manuals/sandboxes/kits/author/base-images.md) to build your own image on top of
this base.
