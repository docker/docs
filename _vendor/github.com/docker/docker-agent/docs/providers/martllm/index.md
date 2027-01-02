---
title: "MartLLM"
description: "Use MartLLM models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, martllm
weight: 175
canonical: https://docs.docker.com/ai/docker-agent/providers/martllm/
---

## Overview

[MartLLM](https://martllm.com/?ref=agent:docker-agent) provides chat models from many model makers
through one OpenAI-compatible API and one API key.
Docker Agent includes the `martllm` provider alias for Chat Completions.

## Setup

1. Create an API key on the [MartLLM keys page](https://martllm.com/signup?ref=agent:docker-agent&next=/dashboard/keys).
2. Set the environment variable:

   ```bash
   export MARTLLM_API_KEY=your-api-key
   ```

Keep API keys out of agent YAML files and source control.

## Usage

### Inline Syntax

```yaml
agents:
  root:
    model: martllm/deepseek/deepseek-v4-flash
    description: Assistant using MartLLM
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  martllm_coder:
    provider: martllm
    model: deepseek/deepseek-v4-flash
    max_tokens: 4096

agents:
  root:
    model: martllm_coder
    description: Assistant using MartLLM
    instruction: You are a helpful assistant.
```

The default model is `deepseek/deepseek-v4-flash`. MartLLM model IDs include a vendor prefix;
Docker Agent splits the provider reference at the first slash and preserves the remaining model ID.

## Model Availability and Metadata

Use the live [MartLLM model catalog](https://api.martllm.com/v1/models) for current model IDs,
availability and prices. Each chat entry lists `supports_tools` and `supported_parameters`;
pick a model that lists `tools` for agents with toolsets.

MartLLM is absent from the embedded models.dev snapshot. This alias does not add
catalog-derived pricing, context limits or attachment capabilities. Unknown attachment
capabilities fall back to text-only; enable capability overrides only after verifying
the chosen model and endpoint support them. See
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides).

## Connection Defaults

- **API:** OpenAI-compatible Chat Completions
- **Base URL:** `https://api.martllm.com/v1`
- **Token variable:** `MARTLLM_API_KEY`

This alias does not enable automatic Responses API selection or OpenAI-vendor-specific fields.
