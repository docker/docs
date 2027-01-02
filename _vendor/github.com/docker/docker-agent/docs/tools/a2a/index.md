---
title: "A2A Tool"
description: "Connect to remote agents via the Agent-to-Agent protocol."
keywords: docker agent, ai agents, tools, toolsets, a2a tool
linkTitle: "A2A"
weight: 60
canonical: https://docs.docker.com/ai/docker-agent/tools/a2a/
---

## Overview

The A2A tool connects to a remote agent exposed over the A2A (Agent-to-Agent) protocol. Unlike [`handoff`](../handoff/index.md), which only targets local agents declared in the same config, `a2a` reaches out to an agent running on the network.

## Configuration

```yaml
toolsets:
  - type: a2a
    url: "http://localhost:8082"
    allow_private_ips: true # Only for trusted local or internal agents
    # Optional: prefix for each remote skill's tool name
    name: research_agent
    # Optional: longest silence accepted from the agent, in seconds
    timeout: 120
    # Optional: custom HTTP headers (typically for auth)
    headers:
      Authorization: "Bearer ${env.A2A_TOKEN}"
      X-Tenant: "acme"
```

Configured headers authenticate invocation requests, but are not sent while fetching the agent card. The current tool therefore cannot discover a server protected by `docker agent serve a2a --auth-token`, which also protects the agent-card endpoint.

The `url` is the server base URL used to discover `/.well-known/agent-card.json`. Local and private-IP servers require `allow_private_ips: true`.

The toolset reads both A2A 1.0 agent cards and legacy 0.3 cards. For 0.3 cards, the primary `url` and complete `additionalInterfaces` entries are treated as the card's interfaces; additional entries missing `url` or `transport` are skipped. A 1.0 card with a `supportedInterfaces` entry that has no URL or no protocol binding is rejected as malformed. Invocation headers are scoped to the origin of the interface selected for the call.

## Properties

| Property   | Type             | Required | Description                                                                                              |
| ---------- | ---------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `url`      | string           | ✓        | A2A server endpoint URL (must include scheme).                                                           |
| `name`     | string           | ✗        | Prefix for each remote skill's tool name. Without it, names use the skill ID or name; cards without skills use the agent name.     |
| `headers`  | map\[string\]string | ✗     | Extra HTTP headers sent with invocation requests, not agent-card discovery (useful for authentication, tenant selection, and tracing). |
| `timeout`  | int              | ✗        | Longest time the agent may send nothing, in seconds (default: `30`). See [Timeout](#timeout).           |

`allow_private_ips` is an optional boolean, defaulting to `false`. It permits agent-card and invocation requests to non-public IP addresses; enable it only for trusted internal agents.

When Docker Desktop is running, eligible requests use its PAC adapter before environment proxy settings. Set `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1` (or `true`, `yes`, or `on`) to restore standard `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, and `NO_PROXY` routing; `NO_PROXY` does not bypass Docker Desktop PAC selection. Docker Agent does not evaluate PAC files or URLs directly—see [Docker Desktop proxy](../fetch/index.md#docker-desktop-proxy).

## Answers

The tool returns the text of the agent's artifacts, or of its messages when there is none. A task that ends as failed, rejected or canceled gives a tool error. When a task waits for input or authentication, the tool also returns the agent's message. Each call starts a new task, so repeat the whole request with the missing information.

## Timeout

`timeout` limits the agent-card request and how long the agent may send nothing during a call. An agent that keeps sending can work for longer. An agent that does not stream sends nothing until it has finished: raise `timeout` if it needs more time. A call fails when the agent sends more than 10 MB.

## Startup failure behaviour

Starting the toolset fetches the remote agent's card (`/.well-known/agent-card.json`). When that request fails with one of a fixed set of retryable HTTP statuses — 429 Too Many Requests, 408 Request Timeout, 500/502/503/504, or 529 (Anthropic-style "overloaded") — Docker Agent paces the next start attempt with the same [bounded exponential backoff gate](../rag/index.md#indexing-failures-retries-and-backoff) that remote MCP and RAG embedding calls use, instead of re-fetching the card on every agent turn. This is a fixed enumeration, not a full 5xx range: less-common codes such as 501, 505, or the Cloudflare 520–527 family do not arm the gate. A server-supplied `Retry-After` header, when present, is honored.

Everything else fails fast, retried every turn with no artificial delay: DNS failures, connection refused, SSRF-blocked private-IP targets (unless `allow_private_ips: true` is set), a malformed or unparsable agent card, and non-retryable HTTP statuses such as 400/401/403/404/501. Only the agent-card fetch during startup is paced; failures from an already-started toolset's per-call `SendStreamingMessage` requests are not.

> [!TIP]
> **See also**
>
> For full details on the A2A protocol and serving agents as A2A endpoints, see [A2A Protocol](../../features/a2a/index.md).
