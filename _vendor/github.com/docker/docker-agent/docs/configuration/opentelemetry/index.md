---
title: "OpenTelemetry Tracing"
description: "Export Docker Agent traces to any OTLP backend, including Langfuse and LangSmith, for debugging agentic workflows."
keywords: docker agent, ai agents, configuration, opentelemetry tracing
weight: 130
canonical: https://docs.docker.com/ai/docker-agent/configuration/opentelemetry/
aliases:
  - /ai/docker-agent/community/opentelemetry/
---

_Docker Agent can export OpenTelemetry traces of an agent run to any OTLP/HTTP backend. This is separate from [product-analytics telemetry](../telemetry/index.md) and is opt-in via the `--otel` flag._

When enabled, Docker Agent emits OpenTelemetry GenAI (`gen_ai.*`) and MCP (`mcp.*`) spans following the [OpenTelemetry semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/). Spans cover the agent turn, model calls (with token usage and cost attributes), tool calls, MCP client/server activity, sub-agent hand-offs, and provider fallbacks. W3C `traceparent` context is propagated so the whole run renders as a single connected trace tree.

## Enabling

```bash
docker agent run agent.yaml --otel
```

Without an exporter endpoint configured, spans are recorded locally as no-ops. To ship them somewhere, set the standard OTLP environment variables described below.

## Configuration

Docker Agent reads the standard OTLP environment variables:

| Variable | Purpose |
| --- | --- |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Base OTLP/HTTP endpoint. The signal subpath (`/v1/traces`, `/v1/metrics`, `/v1/logs`) is appended automatically. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Comma-separated `key=value` headers sent with every export request (for example, an `Authorization` header). |
| `OTEL_RESOURCE_ATTRIBUTES` | Extra resource attributes merged into every span. |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | Set to `true` to capture prompt and response message content as span attributes. Off by default. |

> [!NOTE]
> **Base endpoint, not the full signal URL**
>
> Set `OTEL_EXPORTER_OTLP_ENDPOINT` to the **base** endpoint (for example `https://cloud.langfuse.com/api/public/otel`). Docker Agent appends `/v1/traces` for you, matching the value documented by Langfuse and LangSmith. A bare `host:port` is also accepted and gets `https://` (or `http://` for localhost).

> [!WARNING]
> **Message content can contain sensitive data**
>
> `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` is off by default because chat history routinely contains PII, secrets, and internal documents. Enable it only for backends and environments where exporting that content is acceptable.

## Backends

Protocol support is OTLP over HTTP (`http/protobuf`). gRPC endpoints are not currently supported.

### Langfuse

[Langfuse](https://langfuse.com) exposes an OTLP endpoint and authenticates with HTTP Basic auth built from a project's public and secret keys.

```bash
# Base64 of "public_key:secret_key"
LANGFUSE_AUTH=$(echo -n "pk-lf-...:sk-lf-..." | base64)

export OTEL_EXPORTER_OTLP_ENDPOINT="https://cloud.langfuse.com/api/public/otel"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Basic ${LANGFUSE_AUTH}"

docker agent run agent.yaml --otel
```

Regional and self-hosted hosts use the same `/api/public/otel` base path:

| Region | Endpoint |
| --- | --- |
| EU | `https://cloud.langfuse.com/api/public/otel` |
| US | `https://us.cloud.langfuse.com/api/public/otel` |
| Self-hosted (>= v3.22.0) | `http://localhost:3000/api/public/otel` |

### LangSmith

[LangSmith](https://docs.langchain.com/langsmith/trace-with-opentelemetry) authenticates with an `x-api-key` header (the raw API key, with no `Basic`/`Bearer` prefix). An optional `Langsmith-Project` header routes traces to a named project.

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="https://api.smith.langchain.com/otel"
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your-api-key>,Langsmith-Project=<project>"

docker agent run agent.yaml --otel
```

### Agnost AI

[Agnost AI](https://agnost.ai) accepts OTLP/HTTP traces and identifies your project with an `X-Agnost-Project-ID` header. Copy the project ID from [app.agnost.ai](https://app.agnost.ai). Agnost AI groups spans into conversations by `gen_ai.conversation.id`, which Docker Agent sets to the session ID, and reads the end user from the `enduser.id` resource attribute.

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.agnost.ai"
export OTEL_EXPORTER_OTLP_HEADERS="X-Agnost-Project-ID=<your-project-id>"
export OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true
export OTEL_RESOURCE_ATTRIBUTES="enduser.id=<user-id>"

docker agent run agent.yaml --otel
```

Each session shows up as one conversation with its model calls (prompts and responses, when content capture is on) and tool calls (arguments and results). Runs started with `--session <id>` add to the same conversation. See the [Agnost AI OpenTelemetry guide](https://docs.agnost.ai/otel) for details.

### OpenTelemetry Collector

Any OTLP/HTTP collector (the OpenTelemetry Collector, Grafana Alloy, Jaeger, and so on) works by pointing at its base endpoint:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
docker agent run agent.yaml --otel
```

> [!NOTE]
> **Langfuse and LangSmith ingest traces only**
>
> Both backends accept the traces signal only. Docker Agent also wires metric and log exporters at the same endpoint, so their periodic exports return `404` against trace-only backends. This is harmless to traces but appears in the debug log. Point a full OTLP collector at the endpoint if you also want metrics and logs.

## Trace shape

Agent runs, tool calls and transfers follow the [GenAI semantic conventions v0.1.0](https://github.com/open-telemetry/semantic-conventions-genai/tree/v0.1.0/docs/gen-ai), so a GenAI-aware backend lists them without queries written for Docker Agent:

```text
runtime.session                    one stream (a request, or a sub-agent's session)
└─ invoke_agent Leave              gen_ai.operation.name=invoke_agent, gen_ai.agent.name=Leave
   ├─ chat claude-haiku-5-5        gen_ai.operation.name=chat
   ├─ runtime.tool.call            approval and hooks around the call
   │  └─ execute_tool hr_documents gen_ai.operation.name=execute_tool
   └─ runtime.tool.call
      └─ execute_tool transfer_task   gen_ai.transfer.mode=return_to_caller,
         │                            gen_ai.transfer.target.name=Payroll
         └─ runtime.session
            └─ invoke_agent Payroll
```

- **`invoke_agent {agent}`** — one span per run of an agent, whoever calls it (CLI, API, A2A, AG-UI, a transfer). It carries `gen_ai.agent.name`, `gen_ai.agent.description`, `gen_ai.conversation.id`, the run's `gen_ai.usage.input_tokens` / `gen_ai.usage.output_tokens` and `gen_ai.response.finish_reasons`. A run that fails has status `Error` and an `error.type`; a run stopped while its model answers does not.
- **`execute_tool {tool}`** — one span per tool call that runs. `gen_ai.agent.name` is the agent that called the tool. A call that is denied, rejected without running (a structured output call that is not alone in its batch) or handed to the client has a `runtime.tool.call` span only.
- **Transfers** — `transfer_task` and `handoff` are their tool call: the `execute_tool` span carries `gen_ai.transfer.mode` (`return_to_caller` or `pass_control`) and `gen_ai.transfer.target.name`, also when the transfer is refused. A target that is not an agent of the team is not exported: the name comes from the model. After a `handoff`, or when a conversation is routed, the caller's `invoke_agent` span ends and the target's opens next to it, under the same `runtime.session`.
- **Skills** — `run_skill` names its span `execute_tool run_skill {skill}` and sets `gen_ai.skill.name`. A skill started by a slash command has no tool call: it gets a `runtime.skill` span.
- **AG-UI** — the HTTP server span is named `POST /ag-ui` and carries `http.route`, per the HTTP semantic conventions.

Attributes in the `cagent.*` namespace (`cagent.agent.name`, `cagent.delegation.*`…) are Docker Agent extras, emitted next to the standard ones.

## Schema URL

Every OTLP export — traces, metrics, and logs — carries a resource `schema_url` that declares which version of the [semantic conventions](https://opentelemetry.io/docs/specs/semconv/) the resource attributes follow. Docker Agent emits:

```text
https://opentelemetry.io/schemas/1.43.0
```

The URL resolves to the published [1.43.0 schema](https://opentelemetry.io/schemas/1.43.0) and identifies the conventions the data was produced under. Docker Agent sets no schema URL on its own tracer, meter, or logger scopes, so their instrumentation-scope `schema_url` fields are empty. Bundled instrumentation can set one — the ADK tracer (`gcp.vertex.agent`, active when serving A2A) declares `1.36.0` on its scope. A non-empty scope `schema_url` applies only to that scope's data and is independent of the resource `schema_url`.

For most consumers this is pass-through metadata: collectors and backends that ingest or forward OTLP need no changes when the version advances. Schema-aware consumers can use the URL to translate telemetry between convention versions.

> [!NOTE]
> **Pipelines that validate or translate schemas**
>
> If your pipeline checks schema URLs against an allowlist or translates telemetry from bundled schema definitions (for example the Collector's schema processor), add `1.43.0` to its supported versions when upgrading Docker Agent — before the OTel SDK 1.45 migration, Docker Agent emitted `https://opentelemetry.io/schemas/1.41.0`. No published schema transformation applies to Docker Agent telemetry in the move from `1.41.0` to `1.43.0`: the `1.42.0` schema's only transform renames a `v8js` metric Docker Agent does not emit, and `1.43.0` lists no transforms.

## Inspecting traces locally

Use `--debug` to print telemetry activity to the debug log (`~/.cagent/cagent.debug.log` by default) without standing up a backend:

```bash
docker agent run agent.yaml --otel --debug
```
