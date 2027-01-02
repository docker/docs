---
title: "airub"
description: "Use GPT, Claude, Gemini, Grok and other models through the airub API gateway with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, airub
weight: 15
canonical: https://docs.docker.com/ai/docker-agent/providers/airub/
---

## Overview

[airub](https://airub.ru) is an API gateway available from Russia: one API key
for GPT, Claude, Gemini, Grok and other models, paid in roubles. It exposes an
OpenAI-compatible Chat Completions API, and the OpenAI Responses API for GPT
models. Docker Agent includes airub as a built-in provider in its embedded
provider catalog.

## Setup

1. Create an API key in your airub account (see the
   [connection guide](https://airub.ru/connect)). Keys start with `sk-airub-`.
2. Set the environment variable:

   ```bash
   export AIRUB_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix an airub model ID with `airub/`:

```yaml
agents:
  root:
    model: airub/claude-sonnet-5-5
    description: Assistant using airub
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  airub_model:
    provider: airub
    model: grok-4.7
    context_window: 500000
    max_tokens: 8192

agents:
  root:
    model: airub_model
    description: Assistant using airub
    instruction: You are a helpful assistant.
```

Because airub is not in the `models.dev` catalog, Docker Agent cannot infer a
model's context window automatically. Use a named model with an explicit
`context_window` (rather than the inline `airub/<model>` reference) if you need
context-usage percentage reporting or automatic session compaction.

When airub is selected automatically from available credentials, the default
model is `claude-sonnet-5-5`. Model IDs are passed through as supplied.

## Available Models

List available models with your API key:

```bash
curl -H "Authorization: Bearer $AIRUB_API_KEY" https://api.airub.ru/v1/models
```

Use an ID from the response unchanged as the `model` value, for example:

- `gpt-5.5`, `gpt-5.4-mini`, `gpt-5.6-terra`, `gpt-5.6-sol`, `gpt-6-sol`,
  `gpt-6.2-sol`, `gpt-6.2-astra`, and `gpt-5.4` (Responses API only)
- `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`,
  `claude-fable-5-2`, `claude-opus-5`, `claude-sonnet-5`
- `grok-4.7`

The full catalog is on the [models page](https://airub.ru/models).

Docker Agent does not import context limits or attachment capabilities for
airub models. Attachment detection falls back to text-only, so image and PDF
attachments are dropped, with a warning logged once per model. The models
listed above accept image input; to send images, set
`models.<name>.capabilities`; see
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides):

```yaml
models:
  airub_vision:
    provider: airub
    model: claude-sonnet-5-5
    capabilities:
      image: true
```

## Responses API for GPT Models

The catalog entry uses Chat Completions. `gpt-5.4` is served only through the
OpenAI Responses API, and `gpt-6.2-astra` calls tools only through it. For
these models, set `api_type` explicitly; the base URL stays the same:

```yaml
models:
  airub_gpt:
    provider: airub
    model: gpt-6.2-astra
    provider_opts:
      api_type: openai_responses
```

## How It Works

airub is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/airub.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`; `openai_responses` is also supported on the same base URL for GPT models)
- **Base URL:** `https://api.airub.ru/v1`
- **Token variable:** `AIRUB_API_KEY`

See the [airub API docs](https://airub.ru/docs) (in Russian) for request
options.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: airub/claude-sonnet-5-5
    description: Code assistant using airub
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
