---
title: "Nodecode"
description: "Use Nodecode Cyber v1 with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, nodecode, cyber
weight: 192
canonical: https://docs.docker.com/ai/docker-agent/providers/nodecode/
---

_Use Nodecode Cyber v1 with Docker Agent._

## Overview

[Nodecode](https://nodecode.ai/docs/cyber) provides an OpenAI-compatible
inference API operated by Foresight Labs (EU, GDPR) with memory-only
[Zero Data Retention](https://nodecode.ai/zero-data-retention) (prompts and
responses are processed in memory and not logged to disk or databases;
per-account salted KV caches expire after 30 minutes of idle time). Its flagship
agent model, `nodecode-cyber-v1`, is an abliterated DeepSeek V4.1 Flash 1017
model tuned for authorized security testing and coding workflows with a
1,048,576-token context window. Docker Agent includes Nodecode as a built-in
provider in its embedded provider catalog.

## Setup

1. Create an API key on the [Nodecode Cyber page](https://nodecode.ai/cyber) or
   follow the [Nodecode Cyber API quickstart](https://nodecode.ai/docs/cyber).
2. Set the environment variable:

   ```bash
   export NODECODE_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a Nodecode model ID with `nodecode/`:

```yaml
agents:
  root:
    model: nodecode/nodecode-cyber-v1
    description: Assistant using Nodecode Cyber v1
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  nodecode_model:
    provider: nodecode
    model: nodecode-cyber-v1

agents:
  root:
    model: nodecode_model
    description: Assistant using Nodecode Cyber v1
    instruction: You are a helpful assistant.
```

When Nodecode is selected automatically from available credentials, the default
model is `nodecode-cyber-v1`.

## Available Models

The live model list is public, so no key is required to query it:

```bash
curl https://api.nodecode.ai/v1/models
```

| Model | Description |
| --- | --- |
| `nodecode-cyber-v1` | Abliterated DeepSeek V4.1 Flash 1017 for authorized security testing and coding agents (1,048,576-token context, 131,072-token max output, reasoning, tool calling, image input) |

The `/v1/models` endpoint also lists `nodecode-decide-v1` (a binary classifier)
and `nodecode-image-v1` (image generation); use `nodecode-cyber-v1` for Docker
Agent chat and tool-calling workflows. See the
[Nodecode Cyber documentation](https://nodecode.ai/docs/cyber) for full model
specifications and pricing.

## How It Works

Requests use OpenAI-compatible Chat Completions at `https://api.nodecode.ai/v1`
with `NODECODE_API_KEY`:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`)
- **Base URL:** `https://api.nodecode.ai/v1`
- **Token variable:** `NODECODE_API_KEY`

Context limits, output limits, capabilities, and token pricing for
`nodecode-cyber-v1` come from Docker Agent's embedded
[models.dev](https://models.dev/) catalog. When a Docker Agent models gateway is
configured, the built-in alias routes through that gateway instead; set
`bypass_models_gateway: true` on a named model to call Nodecode directly. See
[Gateway Bypass](../../configuration/models/index.md#gateway-bypass).

## Example: Security Review Assistant

```yaml
agents:
  reviewer:
    model: nodecode/nodecode-cyber-v1
    description: Security code review assistant using Nodecode Cyber v1
    instruction: |
      You are an application security engineer.
      Inspect code for vulnerabilities and suggest concrete fixes.
    toolsets:
      - type: filesystem
        allow_list:
          - "."
      - type: think
```

The `allow_list` keeps file access inside the directory you start the agent
from, so run it from the project you want reviewed. The example has no `shell`
toolset, so the model cannot reach anything outside that directory. See
[Path access control](../../tools/filesystem/index.md#path-access-control).
