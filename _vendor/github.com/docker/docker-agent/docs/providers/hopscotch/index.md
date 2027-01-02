---
title: "Hopscotch"
description: "Use Hopscotch models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, hopscotch
weight: 137
canonical: https://docs.docker.com/ai/docker-agent/providers/hopscotch/
---

## Overview

[Hopscotch](https://hopscotchlabs.ai) is an OpenAI-compatible LLM router that
serves models from many upstream providers through one API key. Docker Agent
includes Hopscotch as a built-in provider in its embedded provider catalog.

## Setup

1. Create an API key in your [Hopscotch](https://hopscotchlabs.ai) account.
2. Set the environment variable:

   ```bash
   export HOPSCOTCH_API_KEY=your-hopscotch-api-key
   ```

## Usage

### Inline Syntax

The first `hopscotch/` selects the provider; the rest is the Hopscotch model ID:

```yaml
agents:
  root:
    model: hopscotch/z-ai/glm-5.3
    description: Assistant using Hopscotch
    instruction: You are a helpful assistant.
```

Hopscotch model IDs name the serving provider before the model, for example
`z-ai/glm-5.3` or `google-aistudio/gemini-4-neon`, so the inline reference is
`hopscotch/z-ai/glm-5.3`. Docker Agent splits only the first slash, so the full
model ID is preserved. A model ID without the
serving provider is rejected with a `400` error.

### Named Model

```yaml
models:
  hopscotch_model:
    provider: hopscotch
    model: google-aistudio/gemini-4-neon
    context_window: 1048576
    max_tokens: 8192

agents:
  root:
    model: hopscotch_model
    description: Assistant using Hopscotch
    instruction: You are a helpful assistant.
```

Because Hopscotch is not in the `models.dev` catalog, Docker Agent cannot infer
a model's context window automatically. Use a named model with an explicit
`context_window` (rather than the inline `hopscotch/<model>` reference) if you
need context-usage percentage reporting or automatic session compaction.

When Hopscotch is selected automatically from available credentials, the
default model is `z-ai/glm-5.3`.

## Available Models

List available models with your API key:

```bash
curl -H "Authorization: Bearer $HOPSCOTCH_API_KEY" https://api.hopscotchlabs.ai/v1/models
```

Use an ID from the response unchanged as the `model` value.

Docker Agent does not import context limits or attachment capabilities for
Hopscotch models. Attachment detection falls back to text-only, so image and
PDF attachments are dropped, with a warning logged once per model. To send
images to a model that accepts them, set `models.<name>.capabilities`; see
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides).

Hopscotch also serves embedding models, which [RAG](../../tools/rag/index.md)
can use. Set `vector_dimensions` to the model's output size, for example 1024
for `cohere/embed-english-v3.0`:

```yaml
strategies:
  - type: chunked-embeddings
    embedding_model: hopscotch/cohere/embed-english-v3.0
    database: ./docs.db
    vector_dimensions: 1024
```

## How It Works

Hopscotch is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/hopscotch.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions
- **Base URL:** `https://api.hopscotchlabs.ai/v1`
- **Token variable:** `HOPSCOTCH_API_KEY`

See the [Hopscotch integration docs](https://docs.hopscotchlabs.ai/integrations/overview)
for model ID rules and the supported endpoints.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: hopscotch/z-ai/glm-5.3
    description: Code assistant using Hopscotch
    instruction: |
      You are an expert programmer.
      Write clean code and follow the conventions of the language.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
