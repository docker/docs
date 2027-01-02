---
title: "Sidehop"
description: "Use Sidehop open-weight and uncensored models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, sidehop, open-weight, uncensored
weight: 264
canonical: https://docs.docker.com/ai/docker-agent/providers/sidehop/
---

## Overview

[Sidehop](https://sidehop.com) is an OpenAI-compatible inference API for
open-weight models such as DeepSeek, Kimi, GLM and Qwen, plus uncensored and
abliterated variants. It passes each request to a company that runs the model,
so that company also receives your prompts. See
[Sidehop's privacy policy](https://sidehop.com/privacy/) before you send
sensitive data. Docker Agent includes Sidehop as a built-in provider in its
embedded provider catalog.

## Setup

1. Create an API key under **API keys** in the [Sidehop dashboard](https://sidehop.com/login/).
2. Set the environment variable:

   ```bash
   export SIDEHOP_API_KEY=your-sidehop-api-key
   ```

## Usage

### Inline Syntax

```yaml
agents:
  root:
    model: sidehop/glm-5.3
    description: Assistant using Sidehop
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  sidehop_model:
    provider: sidehop
    model: glm-5.3
    context_window: 1048576
    max_tokens: 8192

agents:
  root:
    model: sidehop_model
    description: Assistant using Sidehop
    instruction: You are a helpful assistant.
```

Because Sidehop is not in the `models.dev` catalog yet, Docker Agent cannot
infer a model's context window automatically. Use a named model with an
explicit `context_window` (rather than the inline `sidehop/<model>` reference)
if you need context-usage percentage reporting or automatic session compaction.

When Sidehop is selected automatically from available credentials, the default
model is `glm-5.3`.

## Available Models

List available models, with context lengths and prices:

```bash
curl https://api.sidehop.com/v1/models
```

Use an ID from the response unchanged as the `model` value, for example
`glm-5.3`, `kimi-k3.1-pro` or `deepseek-v4.1-flash`. Uncensored variants
include `glm-5.3-uncensored`, `deepseek-v4.1-flash-uncensored` and
`kimi-k3.1-pro-abliterated`.

Each entry's `capabilities.tool_calls` says whether the model supports tool
calls; agents with toolsets need a model where it is `true`. Each entry's
`endpoint` must be `/v1/chat/completions` for the model to work in an agent.

Docker Agent does not import context limits or attachment capabilities for
Sidehop models. Attachment detection falls back to text-only, so image and
PDF attachments are dropped, with a warning logged once per model.

## How It Works

Sidehop is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/sidehop.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions
- **Base URL:** `https://api.sidehop.com/v1`
- **Token variable:** `SIDEHOP_API_KEY`

See the [Sidehop docs](https://sidehop.com/docs/) for the supported endpoints.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: sidehop/glm-5.3
    description: Code assistant using Sidehop
    instruction: |
      You are an expert programmer.
      Write clean code and follow the conventions of the language.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
