---
title: "UncensoredLabs"
description: "Use UncensoredLabs standard and abliterated models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, uncensoredlabs
weight: 183
canonical: https://docs.docker.com/ai/docker-agent/providers/uncensoredlabs/
---

## Overview

[UncensoredLabs](https://uncensoredlabs.dev) is a privacy-first inference API
for standard and abliterated open-weight frontier models (DeepSeek V4.1 Flash,
MiniMax M3.1 Flash, Kimi K3.1 Pro, and GLM-5.3) with 1,048,576-token context
windows and zero prompt/response retention. Docker Agent includes
UncensoredLabs as a built-in provider in its embedded provider catalog.

## Setup

1. Create an API key in the [UncensoredLabs dashboard](https://uncensoredlabs.dev/dashboard/keys).
   New accounts include a $0.10 trial credit with no card required.
2. Set the environment variable:

   ```bash
   export UNCENSOREDLABS_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix an UncensoredLabs model ID with `uncensoredlabs/`:

```yaml
agents:
  root:
    model: uncensoredlabs/deepseek-v4.1-flash-fast
    description: Assistant using UncensoredLabs
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  uncensoredlabs_model:
    provider: uncensoredlabs
    model: deepseek-v4.1-flash-fast
    max_tokens: 8192

agents:
  root:
    model: uncensoredlabs_model
    description: Assistant using UncensoredLabs
    instruction: You are a helpful assistant.
```

When UncensoredLabs is selected automatically from available credentials, the
default model is `deepseek-v4.1-flash-fast`. Model IDs are passed through as
supplied.

## Available Models

The live model list is public, so no key is needed to read it:

```bash
curl https://uncensoredlabs.dev/v1/models
```

Use an ID from the response unchanged as the `model` value, for example
`deepseek-v4.1-flash-fast`, `deepseek-v4.1-flash-1017-abliterated`,
`kimi-k3.1-pro-abliterated`, or `glm-5.3-abliterated`. Each entry lists its
`context_length`, `max_output_tokens`, `capabilities`, and `pricing`. The same
catalog is on the [models page](https://uncensoredlabs.dev/models).

UncensoredLabs is absent from Docker Agent's embedded models.dev catalog.
Docker Agent does not import pricing, context limits, or attachment
capabilities from UncensoredLabs' model list. Attachment detection falls back
to text-only, so image and PDF attachments are dropped, with a warning logged
once per model. If the model you chose supports vision (`capabilities.vision: true`),
set `models.<name>.capabilities`; see
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides):

```yaml
models:
  uncensoredlabs_vision:
    provider: uncensoredlabs
    model: deepseek-v4.1-flash-fast
    capabilities:
      image: true
```

## How It Works

UncensoredLabs is an entry in Docker Agent's built-in provider catalog
(`pkg/model/provider/catalog/providers/uncensoredlabs.json`) that uses the existing OpenAI
implementation:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`; `openai_responses` is also supported on the same base URL)
- **Base URL:** `https://uncensoredlabs.dev/v1`
- **Token variable:** `UNCENSOREDLABS_API_KEY`

See the [UncensoredLabs API docs](https://uncensoredlabs.dev/docs) for request
options.

## Example: Code Assistant

```yaml
agents:
  coder:
    model: uncensoredlabs/kimi-k3.1-pro
    description: Code assistant using UncensoredLabs
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
