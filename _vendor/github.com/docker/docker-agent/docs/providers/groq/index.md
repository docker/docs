---
title: "Groq"
description: "Use Groq fast-inference models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, groq
weight: 130
canonical: https://docs.docker.com/ai/docker-agent/providers/groq/
---

## Overview

[Groq](https://groq.com/) serves open-weight models on its LPU inference engine
through an OpenAI-compatible API, with a focus on very low latency. Docker Agent
includes built-in support for Groq as an alias provider.

## Setup

1. Create an API key from the [Groq Console](https://console.groq.com/keys).
2. Set the environment variable:

   ```bash
   export GROQ_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

```yaml
agents:
  root:
    model: groq/openai/gpt-oss-120b
    description: Assistant using Groq
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  groq_model:
    provider: groq
    model: openai/gpt-oss-120b
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: groq_model
    description: Assistant using Groq
    instruction: You are a helpful assistant.
```

## Available Models

Groq hosts a rotating catalogue of open-weight models. Check the
[Groq models documentation](https://console.groq.com/docs/models) for current
model IDs, context limits, and rate limits.

| Model | Description |
| --- | --- |
| `openai/gpt-oss-120b` | GPT-OSS 120B, strong reasoning and tool calling |
| `openai/gpt-oss-20b` | GPT-OSS 20B, compact reasoning model |
| `qwen/qwen3.8-27b` | Qwen3.8 27B, reasoning and tool calling with vision |

> Model IDs are case-sensitive and must be passed exactly as the catalogue lists
> them.

## How It Works

Groq is implemented as a built-in alias in Docker Agent:

- **API Type:** OpenAI-compatible (`openai_chatcompletions`)
- **Base URL:** `https://api.groq.com/openai/v1`
- **Token Variable:** `GROQ_API_KEY`

## Example: Code Assistant

```yaml
agents:
  coder:
    model: groq/openai/gpt-oss-120b
    description: Code assistant using GPT-OSS
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
