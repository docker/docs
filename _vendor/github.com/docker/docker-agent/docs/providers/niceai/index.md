---
title: "NiceAI"
description: "Use NiceAI, an OpenAI-compatible API gateway for Claude, GPT and Gemini models, with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, niceai
weight: 106
canonical: https://docs.docker.com/ai/docker-agent/providers/niceai/
---

## Overview

[NiceAI](https://niceai.dev) is an OpenAI- and Anthropic-compatible API
gateway for Claude, GPT and Gemini models. Docker Agent includes NiceAI as a
built-in provider in its embedded provider catalog.

## Setup

1. Create an API key on the [NiceAI API keys page](https://niceai.dev/keys)
   and choose a group that includes the model you want to use.
2. Set the environment variable:

   ```bash
   export NICEAI_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a NiceAI model ID with `niceai/`:

```yaml
agents:
  root:
    model: niceai/gpt-6.2-sol
    description: Assistant using NiceAI
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  niceai_model:
    provider: niceai
    model: gpt-6.2-sol
    max_tokens: 8192

agents:
  root:
    model: niceai_model
    description: Assistant using NiceAI
    instruction: You are a helpful assistant.
```

When NiceAI is selected automatically from available credentials, the default
model is `gpt-6.2-sol`. Model IDs are passed through as supplied.

## Available Models

The model list needs your key, and only shows models available to that key's
group:

```bash
curl https://api.niceai.dev/v1/models -H "Authorization: Bearer $NICEAI_API_KEY"
```

Use an ID from the response unchanged as the `model` value, for example
`gpt-6.2-sol` or `gpt-6.3-astra`. Setup guides are in the
[NiceAI docs](https://wiki.niceai.dev).

NiceAI is absent from Docker Agent's embedded models.dev catalog. Docker Agent
does not import pricing, context limits, or attachment capabilities from
NiceAI's model list. Attachment detection falls back to text-only, so image
attachments are dropped unless overridden. If the model you chose supports
vision, set `models.<name>.capabilities`; see
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides):

```yaml
models:
  niceai_vision:
    provider: niceai
    model: gpt-6.2-sol
    capabilities:
      image: true
```

## How It Works

NiceAI is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/niceai.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions
- **Base URL:** `https://api.niceai.dev/v1`
- **Token variable:** `NICEAI_API_KEY`

## Example: Code Assistant

```yaml
agents:
  coder:
    model: niceai/gpt-6.2-sol
    description: Code assistant using NiceAI
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
