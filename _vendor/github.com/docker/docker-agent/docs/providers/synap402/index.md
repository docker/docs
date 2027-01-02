---
title: "Synap402"
description: "Use Synap402 models with Docker Agent."
keywords: docker agent, ai agents, model providers, llm, synap402
weight: 235
canonical: https://docs.docker.com/ai/docker-agent/providers/synap402/
---

## Overview

[Synap402](https://synap402.com/) provides hosted models through an OpenAI-compatible API.
Docker Agent includes the `synap402` provider alias for Chat Completions.

## Setup

1. Sign in to your [Synap402 account](https://synap402.com/account.html) and obtain an API key.
2. Set the environment variable:

   ```bash
   export SYNAP_API_KEY=your-api-key
   ```

Keep API keys out of agent YAML files and source control.

## Usage

### Inline Syntax

```yaml
agents:
  root:
    model: synap402/qwen3-coder-30b
    description: Assistant using Synap402
    instruction: You are a helpful assistant.
```

### Named Model

```yaml
models:
  synap_coder:
    provider: synap402
    model: qwen3-coder-30b
    max_tokens: 4096

agents:
  root:
    model: synap_coder
    description: Assistant using Synap402
    instruction: You are a helpful assistant.
```

The default model is `qwen3-coder-30b`. Other model IDs can include a vendor prefix;
Docker Agent splits the provider reference at the first slash and preserves the remaining model ID.

## Model Availability and Metadata

Use the live [Synap402 model catalog](https://synap402.com/v1/models) for current model IDs,
availability and prices. Access depends on your account and the selected model.

Synap402 is absent from the embedded models.dev snapshot. This alias does not add
catalog-derived pricing, context limits or attachment capabilities. Unknown attachment
capabilities fall back to text-only; enable capability overrides only after verifying
the chosen model and endpoint support them. See
[Attachment Capability Overrides](../../configuration/models/index.md#attachment-capability-overrides).

## Connection Defaults

- **API:** OpenAI-compatible Chat Completions
- **Base URL:** `https://synap402.com/v1`
- **Token variable:** `SYNAP_API_KEY`

This alias does not enable automatic Responses API selection or OpenAI-vendor-specific fields.
