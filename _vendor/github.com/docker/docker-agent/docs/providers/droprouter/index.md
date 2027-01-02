---
title: "DropRouter"
description: "Use DropRouter's prepaid multi-model API with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, droprouter
weight: 257
canonical: https://docs.docker.com/ai/docker-agent/providers/droprouter/
---

## Overview

[DropRouter](https://droprouter.com) is a prepaid, OpenAI-compatible API for
models from several labs on one key. It passes each request to a third-party
supplier that runs the model, so that supplier also receives your prompts. See
[DropRouter's privacy section](https://droprouter.com/#privacy) before you send
sensitive data. Docker Agent includes DropRouter as a built-in provider in its
embedded provider catalog.

## Setup

1. Create an account and an API key at [droprouter.com](https://droprouter.com).
2. Set the environment variable:

   ```bash
   export DROPROUTER_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a DropRouter model ID with `droprouter/`:

```yaml
agents:
  root:
    model: droprouter/deepseek-v4.1-flash
    description: Assistant using DropRouter
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  droprouter_model:
    provider: droprouter
    model: deepseek-v4.1-flash
    context_window: 1048576
    max_tokens: 8192

agents:
  root:
    model: droprouter_model
    description: Assistant using DropRouter
    instruction: You are a helpful assistant.
```

DropRouter is not in the `models.dev` catalog, so Docker Agent cannot infer the
model's context window. Use a named model with an explicit `context_window` if
you need context-usage percentage reporting or automatic session compaction.
The model list reports each model's limit as `context_length`.

When DropRouter is selected automatically from available credentials, the default
model is `deepseek-v4.1-flash`. Model IDs are passed through as supplied.

## Available Models

The model list is public and needs no key:

```bash
curl https://droprouter.com/v1/models
```

It also contains image, video and embedding models. Pick one whose `type` is
`chat` for an agent. Live prices are on
[droprouter.com/models](https://droprouter.com/models).

## How It Works

DropRouter is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/droprouter.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions
- **Base URL:** `https://droprouter.com/v1`
- **Token variable:** `DROPROUTER_API_KEY`

See the [DropRouter docs](https://droprouter.com/docs) for request options.
