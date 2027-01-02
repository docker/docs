---
title: "Scrokroad"
description: "Use Scrokroad's open-weight and uncensored models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, scrokroad, open-weight, uncensored, security
weight: 193
canonical: https://docs.docker.com/ai/docker-agent/providers/scrokroad/
---

_Use Scrokroad's open-weight and uncensored models with Docker Agent._

## Overview

[Scrokroad](https://scrokroad.com) is an OpenAI- and Anthropic-compatible API
for open-weight models, including uncensored variants, for security teams, red
teamers, researchers and builders. Uncensored variants have refusal behaviour
removed from the weights, and their results can differ from the original model.
Use is governed by its
[Acceptable Use Policy](https://scrokroad.com/acceptable-use). Billing is
prepaid in USD. Docker Agent includes Scrokroad as a built-in provider in its
embedded provider catalog.

## Setup

1. Create an API key in the [Scrokroad console](https://scrokroad.com/docs/quickstart).
2. Set the environment variable:

   ```bash
   export SCROKROAD_API_KEY=your-api-key
   ```

## Usage

### Inline Syntax

Prefix a Scrokroad model ID with `scrokroad/`:

```yaml
agents:
  root:
    model: scrokroad/deepseek-v4.1-flash
    description: Assistant using Scrokroad
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  scrokroad_model:
    provider: scrokroad
    model: deepseek-v4.1-flash

agents:
  root:
    model: scrokroad_model
    description: Assistant using Scrokroad
    instruction: You are a helpful assistant.
```

When Scrokroad is selected automatically from available credentials, the
default model is `deepseek-v4.1-flash`.

## Available Models

List the models your key can call (the endpoint requires a key):

```bash
curl https://api.scrokroad.com/v1/models \
  -H "Authorization: Bearer $SCROKROAD_API_KEY"
```

Examples:

| Model | Description |
| --- | --- |
| `deepseek-v4.1-flash` | DeepSeek V4.1 Flash (1,048,576-token context, reasoning, tool calling) |
| `deepseek-v4.1-flash-uncensored` | DeepSeek V4.1 Flash 1214 Uncensored (1,048,576-token context, reasoning, tool calling) |
| `qwen4-35b-uncensored` | Qwen4 35B Uncensored (1,048,576-token context) |
| `glm-5.4-uncensored` | GLM-5.4 Uncensored (1,048,576-token context, reasoning, tool calling) |
| `glm-5.3-flash-uncensored` | GLM-5.3 Flash Uncensored (1,048,576-token context) |
| `kimi-k3.1-pro-uncensored` | Kimi K3.1 Pro Uncensored (1,048,576-token context) |
| `minimax-m3.1-flash` | MiniMax M3.1 Flash (1,048,576-token context) |

Each model ID is one exact variant. See [scrokroad.com/models](https://scrokroad.com/models)
for limits, reasoning levels and pricing.

## How It Works

Requests use OpenAI-compatible Chat Completions at `https://api.scrokroad.com/v1`
with `SCROKROAD_API_KEY`:

- **API type:** OpenAI-compatible Chat Completions (`openai_chatcompletions`)
- **Base URL:** `https://api.scrokroad.com/v1`
- **Token variable:** `SCROKROAD_API_KEY`

Reasoning models accept `reasoning_effort` and return reasoning as
`reasoning_content`. When a Docker Agent models gateway
is configured, the built-in alias routes through that gateway instead; set
`bypass_models_gateway: true` on a named model to call Scrokroad directly. See
[Gateway Bypass](../../configuration/models/index.md#gateway-bypass).

## Images

Scrokroad is absent from Docker Agent's embedded models.dev catalog, so
attachment detection falls back to text-only and image attachments are dropped
before the request is sent. If the model you chose takes image input (the
[model page](https://scrokroad.com/models) says so; for example
`minimax-m3.1-flash`, `deepseek-v4.1-flash` or `qwen4-35b-uncensored`), set
`models.<name>.capabilities`; see
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides):

```yaml
models:
  scrokroad_vision:
    provider: scrokroad
    model: minimax-m3.1-flash
    capabilities:
      image: true
```

Scrokroad accepts images as base64 data URLs only; remote image URLs are
rejected.

## Turning Reasoning Off

`deepseek-v4.1-flash`, `deepseek-v4.1-flash-1214`,
`deepseek-v4.1-flash-uncensored` and `qwen4-35b-uncensored` accept
`reasoning_effort: none`. Docker Agent's `thinking_budget` setting does not
send `reasoning_effort` to these models, so set it through
[`provider_opts.extra_body`](../../configuration/models/index.md#extra-request-body):

```yaml
models:
  scrokroad_fast:
    provider: scrokroad
    model: deepseek-v4.1-flash
    provider_opts:
      extra_body:
        reasoning_effort: none
```

## Example: Security Review Assistant

```yaml
agents:
  reviewer:
    model: scrokroad/deepseek-v4.1-flash-uncensored
    description: Security code review assistant using Scrokroad
    instruction: |
      You are an application security engineer.
      Inspect code for vulnerabilities and suggest concrete fixes.
    toolsets:
      - type: filesystem
        allow_list:
          - "."
      - type: think
```

The `allow_list` keeps file access inside the directory you start the agent
from, so run it from the project you want reviewed. The example has no `shell`
toolset, so the model cannot reach anything outside that directory. See
[Path access control](../../tools/filesystem/index.md#path-access-control).
