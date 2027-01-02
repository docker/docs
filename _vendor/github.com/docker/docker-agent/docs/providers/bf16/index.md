---
title: "BF16"
description: "Use bf16.ai 1M-context uncensored open-weight models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, bf16
weight: 105
canonical: https://docs.docker.com/ai/docker-agent/providers/bf16/
---

## Overview

[bf16.ai](https://bf16.ai) is an inference API for 1M-context uncensored
open-weight models (DeepSeek V4.1 Flash, GLM-5.3, Kimi K3.1 Pro, and Qwen4
35B-A3B) with tool calling, reasoning, and vision support. Docker Agent
includes BF16 as a built-in provider in its embedded provider catalog.

BF16 offers zero prompt retention. It does not store prompts or generated
responses. It retains operational and abuse-prevention metadata for 90 days
and accounting records for seven years. See the
[BF16 privacy policy](https://bf16.ai/legal/privacy) for details.

## Setup

1. Create an API key in the [bf16.ai dashboard](https://bf16.ai/dashboard/keys).
2. Set the environment variable:

   ```bash
   export BF16_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a bf16.ai model ID with `bf16/`:

```yaml
agents:
  root:
    model: bf16/deepseek/deepseek-v4.1-flash-uncensored-fast
    description: Assistant using BF16
    instruction: You are a helpful assistant.
```

Docker Agent splits the inline reference at the first slash, sending
`deepseek/deepseek-v4.1-flash-uncensored-fast` to bf16.ai unchanged.

### Named Model

```yaml
models:
  bf16_model:
    provider: bf16
    model: deepseek/deepseek-v4.1-flash-uncensored-fast
    max_tokens: 8192

agents:
  root:
    model: bf16_model
    description: Assistant using BF16
    instruction: You are a helpful assistant.
```

When BF16 is selected automatically from available credentials, the default
model is `deepseek/deepseek-v4.1-flash-uncensored-fast`. Model IDs are passed
through as supplied.

## Available Models

The live model list is public, so no key is needed to inspect it:

```bash
curl https://api.bf16.ai/v1/models
```

Use an ID from the response unchanged as the `model` value, for example:

- `deepseek/deepseek-v4.1-flash-uncensored-fast`
- `deepseek/deepseek-v4.1-flash-uncensored`
- `zai-org/glm-5.3-flash-uncensored`
- `zai-org/glm-5.3-uncensored`
- `moonshotai/kimi-k3.1-pro-uncensored`
- `qwen/qwen4-35b-a3b-uncensored`

The same catalog and per-model pricing are published on the
[bf16.ai models page](https://bf16.ai/models).

BF16 is absent from Docker Agent's embedded models.dev catalog. Docker Agent
does not import pricing, context limits, or attachment capabilities from
bf16.ai's model list. Attachment detection falls back to text-only, so image
attachments are dropped unless overridden. If the model you chose supports
vision (for example `deepseek/deepseek-v4.1-flash-uncensored-fast`,
`moonshotai/kimi-k3.1-pro-uncensored`, or `qwen/qwen4-35b-a3b-uncensored`),
set `models.<name>.capabilities`; see
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides):

```yaml
models:
  bf16_vision:
    provider: bf16
    model: deepseek/deepseek-v4.1-flash-uncensored-fast
    capabilities:
      image: true
```

## How It Works

BF16 is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/bf16.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`;
  `openai_responses` is also supported on the same base URL)
- **Base URL:** `https://api.bf16.ai/v1`
- **Token variable:** `BF16_API_KEY`

See the [bf16.ai API docs](https://bf16.ai/docs) for request options.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: bf16/deepseek/deepseek-v4.1-flash-uncensored-fast
    description: Code assistant using BF16
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
