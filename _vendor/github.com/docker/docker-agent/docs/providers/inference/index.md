---
title: "Inference.net"
description: "Use Inference.net models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, inference, inference.net
weight: 146
canonical: https://docs.docker.com/ai/docker-agent/providers/inference/
---

_Use Inference.net models with Docker Agent._

## Overview

[Inference.net](https://inference.net) serves open-weight and frontier models
through an OpenAI-compatible API. Docker Agent includes built-in support for
Inference.net as an alias provider under its canonical models.dev ID
(`inference`). Current model IDs are on the public
[model list](https://api.inference.net/v1/models).

## Setup

1. Create an API key at [inference.net](https://inference.net).
2. Set the environment variable:

   ```bash
   export INFERENCE_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix an Inference.net model ID with `inference/`:

```yaml
agents:
  root:
    model: inference/glm-5.3
    description: Assistant using Inference.net
    instruction: You are a helpful assistant.
```

For model IDs that already include a vendor prefix in `/v1/models` (such as
`moonshotai/kimi-k3.1-pro`), keep the model ID after `inference/`:
`inference/moonshotai/kimi-k3.1-pro`.

### Named Model

```yaml
models:
  inference_model:
    provider: inference
    model: glm-5.3

agents:
  root:
    model: inference_model
    description: Assistant using Inference.net
    instruction: You are a helpful assistant.
```

When Inference.net is selected automatically from available credentials, the
default model is `glm-5.3`.

## Available Models

To get the full live model list directly (no API key required), query the public
`/v1/models` endpoint:

```bash
curl https://api.inference.net/v1/models
```

You can also run `docker agent models list --provider inference` (with
`INFERENCE_API_KEY` set, or `--all`). The CLI lists usable entries from
models.dev alongside the configured default (`glm-5.3`), and falls back to
fetching Inference.net's `/v1/models` endpoint only when models.dev has no
usable Inference.net entries. If models.dev contains at least one usable entry,
the CLI skips the live fetch.

Use an ID from the response unchanged as the `model` value, for example
`glm-5.3`, `glm-5.3-flash`, `moonshotai/kimi-k3.1-pro`, `kimi-k3.1-pro-cyber`,
or `deepseek-v4.1-flash-1017-cyber`.

For models not listed in Docker Agent's embedded models.dev snapshot, Docker
Agent does not import pricing, context limits, or attachment capabilities
automatically, and attachment detection falls back to text-only. Set `cost` or
`capabilities` on a named model when needed; see
[Custom Token Pricing](../../configuration/models/index.md#custom-token-pricing)
and
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides).

## How It Works

Inference.net is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/inference.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`)
- **Base URL:** `https://api.inference.net/v1`
- **Token variable:** `INFERENCE_API_KEY`

When a Docker Agent models gateway is configured, the built-in alias routes
through that gateway instead; set `bypass_models_gateway: true` on a named model
to call Inference.net directly. See
[Gateway Bypass](../../configuration/models/index.md#gateway-bypass).
