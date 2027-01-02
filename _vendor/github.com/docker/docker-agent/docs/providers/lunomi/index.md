---
title: "Lunomi"
description: "Use Lunomi 1M-context uncensored open-weight FP8 models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, lunomi
weight: 256
canonical: https://docs.docker.com/ai/docker-agent/providers/lunomi/
---

## Overview

[Lunomi](https://lunomi.io) is an OpenAI-compatible inference API for 1M-context
(1,048,576 tokens) uncensored open-weight FP8 text models (DeepSeek V4.1 Flash
and Qwen4 35B-A3B, in both thinking and `-nothink` variants) with automatic
per-account prefix caching. Per [Lunomi's privacy policy](https://lunomi.io/privacy),
prompt and response text are processed in memory and not written to databases or
logs, while prompt prefixes may be briefly cached in memory, per-request usage
metadata is retained for 90 days, and request headers (never content) may be
logged on errors. Docker Agent includes Lunomi as a built-in provider in its
embedded provider catalog.

## Setup

1. Create an API key at [lunomi.io/keys](https://lunomi.io/keys).
2. Set the environment variable:

   ```bash
   export LUNOMI_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a Lunomi model ID with `lunomi/`:

```yaml
agents:
  root:
    model: lunomi/deepseek-v4.1-flash-uncensored
    description: Assistant using Lunomi
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  lunomi_model:
    provider: lunomi
    model: deepseek-v4.1-flash-uncensored
    context_window: 1048576
    max_tokens: 8192

agents:
  root:
    model: lunomi_model
    description: Assistant using Lunomi
    instruction: You are a helpful assistant.
```

Because Lunomi is not yet in the `models.dev` catalog, Docker Agent cannot infer
the model's context window automatically. Use a named model with an explicit
`context_window: 1048576` (rather than the inline `lunomi/<model>` reference) if
you need context-usage percentage reporting or automatic session compaction.

When Lunomi is selected automatically from available credentials, the default
model is `deepseek-v4.1-flash-uncensored`. Model IDs are passed through as
supplied.

## Available Models

List available models with your API key:

```bash
curl -H "Authorization: Bearer $LUNOMI_API_KEY" https://api.lunomi.io/v1/models
```

Available text models:

- `deepseek-v4.1-flash-uncensored` (thinking)
- `deepseek-v4.1-flash-uncensored-nothink` (direct)
- `qwen4-35b-a3b-uncensored` (thinking)
- `qwen4-35b-a3b-uncensored-nothink` (direct)

Pricing and limits are listed on [lunomi.io/pricing](https://lunomi.io/pricing).
All four models are text-only (no image or PDF input).

## How It Works

Lunomi is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/lunomi.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`; `openai_responses` is also supported on the same base URL)
- **Base URL:** `https://api.lunomi.io/v1`
- **Token variable:** `LUNOMI_API_KEY`

See the [Lunomi API docs](https://lunomi.io/docs) for request options.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: lunomi/deepseek-v4.1-flash-uncensored
    description: Code assistant using Lunomi
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
