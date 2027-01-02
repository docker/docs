---
title: "Fluence"
description: "Use Fluence Inference models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, fluence, inference
weight: 262
canonical: https://docs.docker.com/ai/docker-agent/providers/fluence/
---

_Use Fluence Inference models with Docker Agent._

## Overview

[Fluence Inference](https://inference.fluence.cloud) provides an
OpenAI-compatible API with models from many labs behind one key. Model IDs use
the `vendor/model` form, for example `z-ai/glm-5.3-flashx` or
`openai/gpt-oss-120b`. Docker Agent includes Fluence as a built-in provider in
its embedded provider catalog.

## Setup

1. Create an API key at [inference.fluence.cloud](https://inference.fluence.cloud).
2. Set the environment variable:

   ```bash
   export FLUENCE_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a Fluence model ID with `fluence/`:

```yaml
agents:
  root:
    model: fluence/z-ai/glm-5.3-flashx
    description: Assistant using Fluence Inference
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  fluence_model:
    provider: fluence
    model: z-ai/glm-5.3-flashx

agents:
  root:
    model: fluence_model
    description: Assistant using Fluence Inference
    instruction: You are a helpful assistant.
```

When Fluence is selected automatically from available credentials, the default
model is `z-ai/glm-5.3-flashx`.

## Available Models

The live model list is public, so no key is required to query it:

```bash
curl https://api.fluence.cloud/v1/models
```

Each entry lists the model's context window, maximum output, and the API
protocols it supports (Chat Completions, Responses, and Messages).

## How It Works

Requests use OpenAI-compatible Chat Completions at `https://api.fluence.cloud/v1`
with `FLUENCE_API_KEY`:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`)
- **Base URL:** `https://api.fluence.cloud/v1`
- **Token variable:** `FLUENCE_API_KEY`

Fluence is not yet in the embedded [models.dev](https://models.dev/) catalog, so
Docker Agent does not know a model's context limit, output limit, or pricing
from it. When a Docker Agent models gateway is configured, the built-in alias
routes through that gateway instead; set `bypass_models_gateway: true` on a
named model to call Fluence directly. See
[Gateway Bypass](../../configuration/models/index.md#gateway-bypass).

## Example: Coding Assistant

```yaml
agents:
  coder:
    model: fluence/z-ai/glm-5.3-flashx
    description: Coding assistant using Fluence Inference
    instruction: |
      You are a careful software engineer.
      Read the code before changing it and explain what you changed.
    toolsets:
      - type: filesystem
        allow_list:
          - "."
      - type: think
```

The `allow_list` keeps file access inside the directory you start the agent
from. See
[Path access control](../../tools/filesystem/index.md#path-access-control).
