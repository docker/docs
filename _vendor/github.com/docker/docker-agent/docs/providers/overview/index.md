---
title: "Model Providers"
description: "Docker Agent supports multiple AI model providers. Choose the right one for your use case, or use multiple providers in the same configuration."
keywords: docker agent, ai agents, model providers, llm
linkTitle: "Overview"
weight: 10
canonical: https://docs.docker.com/ai/docker-agent/providers/overview/
aliases:
  - /ai/docker-agent/model-providers/
---

_Docker Agent supports multiple AI model providers. Choose the right one for your use case, or use multiple providers in the same configuration._

## Supported Providers

- [**OpenAI**](../openai/index.md) — GPT-5, GPT-5-mini, GPT-4o.
- [**Anthropic**](../anthropic/index.md) — Claude models for coding and analysis. See [Claude access paths](../anthropic/index.md#claude-access-paths) for protocol, host and model-specific limits.
- [**Google Gemini**](../google/index.md) — Gemini 4 (Carbon, Neon, Hydrogen, Argon), Gemini 3.
- [**AWS Bedrock**](../bedrock/index.md) — access Claude, Nova, Llama, and more through AWS infrastructure.
- [**Docker Model Runner**](../dmr/index.md) — run models locally with Docker. No API keys, no costs.
- [**Local Models**](../local/index.md) — run Ollama, vLLM, or LocalAI locally. No API key required.
- [**Nativ**](../nativ/index.md) — run MLX models locally on Apple Silicon through a custom provider.
- [**Rapid-MLX**](../rapid-mlx/index.md) — serve MLX models locally on Apple Silicon through a custom provider.
- [**Provider Definitions**](../custom/index.md) — define reusable provider configurations with shared defaults for any provider type.

## Quick Comparison

| Provider            | Key              | Local? | Strengths                                             |
| ------------------- | ---------------- | ------ | ----------------------------------------------------- |
| OpenAI              | `openai`         | No     | Broad model selection, tool calling, multimodal       |
| Anthropic           | `anthropic`      | No     | Strong coding, extended thinking, large context       |
| Google              | `google`         | No     | Fast inference, competitive pricing, multimodal       |
| AWS Bedrock         | `amazon-bedrock` | No     | Enterprise features, multiple models, AWS integration |
| Docker Model Runner | `dmr`            | Yes    | No API costs, data privacy, offline capable           |
| Local Models (Ollama / vLLM) | `ollama` / custom | Yes | No API costs, full data privacy, any OpenAI-compatible server |

## Provider Credentials

Use this table to find a built-in provider's config key and authentication method. For ways to supply credentials without embedding secrets in YAML, see [Managing Secrets](../../guides/secrets/index.md). Individual provider pages cover setup and provider-specific overrides.

<!-- BEGIN GENERATED:provider-credentials -->

| Provider | Alias | API Key / Env Variable |
| --- | --- | --- |
| [OpenAI](../openai/index.md) | `openai` | `OPENAI_API_KEY` |
| [Anthropic](../anthropic/index.md) | `anthropic` | `ANTHROPIC_API_KEY` |
| [Google Gemini](../google/index.md) | `google` | `GOOGLE_API_KEY` or `GEMINI_API_KEY` |
| [AWS Bedrock](../bedrock/index.md) | `amazon-bedrock` | `AWS_BEARER_TOKEN_BEDROCK` or the standard AWS credentials chain |
| [Docker Model Runner](../dmr/index.md) | `dmr` | None (local) |
| [airub](../airub/index.md) | `airub` | `AIRUB_API_KEY` |
| [API Route](../api-route/index.md) | `api-route` | `API_ROUTE_API_KEY` |
| [Atlas Cloud](../atlascloud/index.md) | `atlascloud` | `ATLASCLOUD_API_KEY` |
| Azure OpenAI | `azure` | `AZURE_API_KEY` + `base_url` |
| [Baseten](../baseten/index.md) | `baseten` | `BASETEN_API_KEY` |
| [BF16](../bf16/index.md) | `bf16` | `BF16_API_KEY` |
| [Cerebras](../cerebras/index.md) | `cerebras` | `CEREBRAS_API_KEY` |
| [ChatGPT (OpenAI account)](../chatgpt/index.md) | `chatgpt` | sign in with your ChatGPT account: `docker agent setup` |
| [Cloudflare AI Gateway](../cloudflare-ai-gateway/index.md) | `cloudflare-ai-gateway` | `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_GATEWAY_ID` |
| [Cloudflare Workers AI](../cloudflare-workers-ai/index.md) | `cloudflare-workers-ai` | `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` |
| [CloudGPU](../cloudgpu/index.md) | `cloudgpu` | `CLOUDGPU_API_KEY` |
| [DaoXE](../daoxe/index.md) | `daoxe` | `DAOXE_API_KEY` |
| [DeepSeek](../deepseek/index.md) | `deepseek` | `DEEPSEEK_API_KEY` |
| [DropRouter](../droprouter/index.md) | `droprouter` | `DROPROUTER_API_KEY` |
| [Fireworks AI](../fireworks/index.md) | `fireworks-ai` | `FIREWORKS_API_KEY` |
| [Fluence](../fluence/index.md) | `fluence` | `FLUENCE_API_KEY` |
| [GitHub Copilot](../github-copilot/index.md) | `github-copilot` | `GITHUB_TOKEN` or `GH_TOKEN` (PAT with `copilot` scope) |
| [GMI Cloud](../gmicloud/index.md) | `gmicloud` | `GMICLOUD_API_KEY` or `GMI_API_KEY` |
| [Groq](../groq/index.md) | `groq` | `GROQ_API_KEY` |
| [HopBase](../hopbase/index.md) | `hopbase` | `HOPBASE_API_KEY` |
| [Hopscotch](../hopscotch/index.md) | `hopscotch` | `HOPSCOTCH_API_KEY` |
| [Hugging Face](../huggingface/index.md) | `huggingface` | `HF_TOKEN` |
| [Infer](../infer/index.md) | `infer` | `INFER_API_KEY` |
| [Inference.net](../inference/index.md) | `inference` | `INFERENCE_API_KEY` |
| [Lunaroute](../lunaroute/index.md) | `lunaroute` | `LUNAROUTE_API_KEY` |
| [Lunomi](../lunomi/index.md) | `lunomi` | `LUNOMI_API_KEY` |
| [MartLLM](../martllm/index.md) | `martllm` | `MARTLLM_API_KEY` |
| [MiniMax](../minimax/index.md) | `minimax` | `MINIMAX_API_KEY` |
| [Mistral](../mistral/index.md) | `mistral` | `MISTRAL_API_KEY` |
| [Moonshot AI](../moonshot/index.md) | `moonshotai` | `MOONSHOT_API_KEY` |
| [Morse](../morse/index.md) | `morse` | `MORSE_API_KEY` |
| [Nebius Token Factory](../nebius/index.md) | `nebius` | `NEBIUS_API_KEY` |
| [NiceAI](../niceai/index.md) | `niceai` | `NICEAI_API_KEY` |
| [Nodecode](../nodecode/index.md) | `nodecode` | `NODECODE_API_KEY` |
| [NVIDIA NIM](../nvidia/index.md) | `nvidia` | `NVIDIA_API_KEY` |
| [Obscurify.ai](../obscurify/index.md) | `obscurify` | `OBSCURIFY_API_KEY` |
| [Ollama](../local/index.md) | `ollama` | None (local) |
| [OpenCode Go](../opencode-go/index.md) | `opencode-go` | `OPENCODE_API_KEY` |
| [OpenCode Zen](../opencode-zen/index.md) | `opencode` | `OPENCODE_API_KEY` |
| [OpenRouter](../openrouter/index.md) | `openrouter` | `OPENROUTER_API_KEY` |
| [Opper](../opper/index.md) | `opper` | `OPPER_API_KEY` |
| [OrcaRouter](../orcarouter/index.md) | `orcarouter` | `ORCAROUTER_API_KEY` |
| [OVHcloud](../ovhcloud/index.md) | `ovhcloud` | `OVH_AI_ENDPOINTS_ACCESS_TOKEN` |
| [PopNow](../popnow/index.md) | `popnow` | `POPNOW_API_KEY` |
| Requesty | `requesty` | `REQUESTY_API_KEY` |
| [Runcrate](../runcrate/index.md) | `runcrate` | `RUNCRATE_API_KEY` |
| [Scrokroad](../scrokroad/index.md) | `scrokroad` | `SCROKROAD_API_KEY` |
| [Sidehop](../sidehop/index.md) | `sidehop` | `SIDEHOP_API_KEY` |
| [SparkRay](../sparkray/index.md) | `sparkray` | `SPARKRAY_API_KEY` |
| [Straitly](../straitly/index.md) | `straitly` | `STRAITLY_API_KEY` |
| [Synap402](../synap402/index.md) | `synap402` | `SYNAP_API_KEY` |
| [Together AI](../together/index.md) | `togetherai` | `TOGETHER_API_KEY` |
| [TrustedRouter](../trustedrouter/index.md) | `trustedrouter` | `TRUSTEDROUTER_API_KEY` |
| [UncensoredLabs](../uncensoredlabs/index.md) | `uncensoredlabs` | `UNCENSOREDLABS_API_KEY` |
| [Vercel AI Gateway](../vercel/index.md) | `vercel` | `AI_GATEWAY_API_KEY` |
| [xAI (Grok)](../xai/index.md) | `xai` | `XAI_API_KEY` |

<!-- END GENERATED:provider-credentials -->

## Additional Built-in Providers

The [credential table](#provider-credentials) includes built-in aliases as well as the core providers. Select one using the inline form below:

```bash
# Use built-in providers inline
agents:
  root:
    model: mistral/mistral-large-latest
```

## Using Multiple Providers

Different agents can use different providers in the same configuration:

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-5
    max_tokens: 64000
  gpt:
    provider: openai
    model: gpt-5.6-sol
  local:
    provider: dmr
    model: ai/qwen3

agents:
  root:
    model: claude # coordinator uses Claude
    sub_agents: [coder, helper]
  coder:
    model: gpt # coder uses GPT-5
  helper:
    model: local # helper runs locally for free
```

Built-in provider IDs follow the models.dev catalogue. The legacy IDs
`fireworks`, `together`, `moonshot`, and `opencode-zen` remain accepted as
`fireworks-ai`, `togetherai`, `moonshotai`, and `opencode`, respectively. New
configurations use the canonical IDs; older Docker Agent binaries may not
recognize them. API model names, URLs, and environment variables are unchanged.
Custom provider definitions take precedence over built-in IDs.
