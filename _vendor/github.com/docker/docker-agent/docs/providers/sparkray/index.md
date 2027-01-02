---
title: "SparkRay"
description: "Use SparkRay OpenAI-compatible models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, sparkray
weight: 245
canonical: https://docs.docker.com/ai/docker-agent/providers/sparkray/
---

_Use SparkRay OpenAI-compatible models with Docker Agent._

## Overview

[SparkRay](https://sparkray.ai) provides an OpenAI-compatible inference API for
chat, reasoning, and embedding models billed directly in USD pay-as-you-go.
Model IDs use the `vendor/model/chat` form, for example
`deepseek/v4.1-flash/chat` or `google/gemini-3.8-flash/chat`. Docker Agent
includes SparkRay as a built-in provider in its embedded provider catalog.

## Setup

1. Create an API key in the [SparkRay Console](https://sparkray.ai/console).
2. Set the environment variable:

   ```bash
   export SPARKRAY_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a SparkRay model ID with `sparkray/`:

```yaml
agents:
  root:
    model: sparkray/deepseek/v4.1-flash/chat
    description: Assistant using SparkRay
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  sparkray_model:
    provider: sparkray
    model: deepseek/v4.1-flash/chat

agents:
  root:
    model: sparkray_model
    description: Assistant using SparkRay
    instruction: You are a helpful assistant.
```

When SparkRay is selected automatically from available credentials, the default
model is `deepseek/v4.1-flash/chat`.

## Available Models

Browse live models and per-token USD rates at
[sparkray.ai/pricing](https://sparkray.ai/pricing) or query the `/v1/models`
endpoint with your API key:

```bash
curl -H "Authorization: Bearer $SPARKRAY_API_KEY" https://api.sparkray.ai/v1/models
```

## How It Works

Requests use OpenAI-compatible Chat Completions at `https://api.sparkray.ai/v1`
with `SPARKRAY_API_KEY`:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`)
- **Base URL:** `https://api.sparkray.ai/v1`
- **Token variable:** `SPARKRAY_API_KEY`

SparkRay is not yet in the embedded [models.dev](https://models.dev/) catalog,
so Docker Agent does not know a model's context limit, output limit, or pricing
from it. When a Docker Agent models gateway is configured, the built-in alias
routes through that gateway instead; set `bypass_models_gateway: true` on a
named model to call SparkRay directly. See
[Gateway Bypass](../../configuration/models/index.md#gateway-bypass).

## Example: Coding Assistant

```yaml
agents:
  coder:
    model: sparkray/deepseek/v4.1-flash/chat
    description: Coding assistant using SparkRay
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
