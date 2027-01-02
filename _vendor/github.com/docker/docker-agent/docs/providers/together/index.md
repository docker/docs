---
title: "Together AI"
description: "Use Together AI models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, together ai
weight: 250
canonical: https://docs.docker.com/ai/docker-agent/providers/together/
---

## Overview

[Together AI](https://www.together.ai/) is one of the largest hosts of open
models, serving Llama, Qwen, DeepSeek, Kimi, GLM and others through an
OpenAI-compatible API. Docker Agent includes built-in support for Together AI as
an alias provider.

Use the provider ID `togetherai`. The legacy ID `together` is also accepted.

## Setup

1. Create an API key from the [Together AI settings](https://api.together.ai/settings/api-keys).
2. Set the environment variable:

   ```bash
   export TOGETHER_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

```yaml
agents:
  root:
    model: togetherai/deepseek-ai/DeepSeek-V4.1-Flash
    description: Assistant using Together AI
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  together_model:
    provider: togetherai
    model: deepseek-ai/DeepSeek-V4.1-Flash
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: together_model
    description: Assistant using Together AI
    instruction: You are a helpful assistant.
```

## Available Models

Together AI serves a broad, changing catalog of open-weight models. Check the
[Together AI model library](https://docs.together.ai/docs/serverless-models) for
current model IDs, context limits, and pricing.

| Model | Description |
| --- | --- |
| `zai-org/GLM-5.3` | GLM-5.3, strong coding and reasoning |
| `deepseek-ai/DeepSeek-V4.1-Flash` | DeepSeek V4.1 Flash, fast coding and reasoning with vision |

> Model IDs are case-sensitive and must be passed exactly as the catalogue lists
> them.

## How It Works

Together AI is implemented as a built-in alias in Docker Agent:

- **API Type:** OpenAI-compatible (`openai_chatcompletions`)
- **Base URL:** `https://api.together.xyz/v1`
- **Token Variable:** `TOGETHER_API_KEY`

Because Together AI fronts open-weight models whose chat templates may reject
more than one leading system message, Docker Agent coalesces its per-source
system messages into a single one for this provider.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: togetherai/deepseek-ai/DeepSeek-V4.1-Flash
    description: Code assistant using DeepSeek on Together AI
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```

See [`examples/together.yaml`](https://github.com/docker/docker-agent/blob/main/examples/together.yaml) for a starter configuration.
