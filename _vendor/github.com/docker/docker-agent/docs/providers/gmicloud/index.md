---
title: "GMI Cloud"
description: "Use GMI Cloud models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, gmi cloud, gmicloud
weight: 263
canonical: https://docs.docker.com/ai/docker-agent/providers/gmicloud/
---

_Use GMI Cloud models with Docker Agent._

## Overview

[GMI Cloud](https://www.gmicloud.ai) provides an OpenAI-compatible inference API.
Model IDs use the `vendor/model` form, for example
`deepseek-ai/DeepSeek-V4-Flash`. Docker Agent includes GMI Cloud as a built-in
provider in its embedded provider catalog, under the `gmicloud` ID.

## Setup

1. Create an API key in the [GMI Cloud console](https://console.gmicloud.ai/).
2. Set the environment variable:

   ```bash
   export GMICLOUD_API_KEY=your-api-key
   ```

   `GMI_API_KEY`, the name used in GMI Cloud's API reference, is also accepted.
   `GMICLOUD_API_KEY` takes precedence when both are set.

## Usage

### Inline Syntax

Prefix a GMI Cloud model ID with `gmicloud/`:

```yaml
agents:
  root:
    model: gmicloud/deepseek-ai/DeepSeek-V4-Flash
    description: Assistant using GMI Cloud
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  gmicloud_model:
    provider: gmicloud
    model: deepseek-ai/DeepSeek-V4-Flash

agents:
  root:
    model: gmicloud_model
    description: Assistant using GMI Cloud
    instruction: You are a helpful assistant.
```

When GMI Cloud is selected automatically from available credentials, the default
model is [`deepseek-ai/DeepSeek-V4-Flash`](https://docs.gmicloud.ai/model-quickstarts/text/deepseek-ai-deepseek-v4-flash).

## Output Limit

Docker Agent sends no output limit to GMI Cloud unless you set `max_tokens` on
a model. GMI Cloud's
[LLM API reference](https://docs.gmicloud.ai/inference-engine/api-reference/llm-api-reference)
lists a default of 2000 for requests without one.

## Available Models

List the models available to your key:

```bash
curl https://api.gmi-serving.com/v1/models \
  -H "Authorization: Bearer ${GMICLOUD_API_KEY:-$GMI_API_KEY}"
```

## How It Works

Requests use OpenAI-compatible Chat Completions:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`)
- **Base URL:** `https://api.gmi-serving.com/v1`
- **Token variables:** `GMICLOUD_API_KEY`, then `GMI_API_KEY`

See GMI Cloud's
[LLM API reference](https://docs.gmicloud.ai/inference-engine/api-reference/llm-api-reference)
for request parameters and endpoint behavior.
