---
title: "xAI (Grok)"
description: "Use xAI's Grok models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, xai (grok)
weight: 270
canonical: https://docs.docker.com/ai/docker-agent/providers/xai/
---

## Overview

xAI provides the Grok family of models through an OpenAI-compatible API. Docker Agent includes built-in support for xAI as an alias provider.

## Setup

1. Get an API key from [xAI Console](https://console.x.ai/)
2. Set the environment variable:

   ```bash
   export XAI_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

```yaml
agents:
  root:
    model: xai/grok-4.5
    description: Assistant using Grok
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  grok:
    provider: xai
    model: grok-4.5
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: grok
    description: Assistant using Grok
    instruction: You are a helpful assistant.
```

## Available Models

| Model       | Description                              | Context |
| ----------- | ----------------------------------------- | ------- |
| `grok-4.5`  | Default Grok model; strong reasoning and tool calling | 500K    |
| `grok-4.6`  | Newest Grok release                        | 500K    |
| `grok-4.3`  | Previous generation Grok model             | 1M      |

Check the [xAI documentation](https://docs.x.ai/docs) for the latest available models.

## Extended Thinking

Docker Agent's `thinking_budget` field is **not applied** to xAI models: the underlying OpenAI-compatible client only sends `reasoning_effort` for OpenAI reasoning model names (o-series, gpt-5). Setting `thinking_budget` on a Grok model passes config validation but has no effect on the request.

Grok reasoning models (e.g. `grok-4.5`) reason on their own without configuration. For non-reasoning models, use the [think tool](../../tools/think/index.md) instead.

## How It Works

xAI is implemented as a built-in alias in Docker Agent:

- **API Type:** OpenAI-compatible (`openai_chatcompletions`)
- **Base URL:** `https://api.x.ai/v1`
- **Token Variable:** `XAI_API_KEY`

## Example: Research Assistant

```yaml
agents:
  researcher:
    model: xai/grok-4.5
    description: Research assistant with real-time knowledge
    instruction: |
      You are a research assistant using Grok.
      Provide well-researched, factual responses.
      Cite sources when available.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
      - type: think
```

See [`examples/grok.yaml`](https://github.com/docker/docker-agent/blob/main/examples/grok.yaml) for a starter configuration.
