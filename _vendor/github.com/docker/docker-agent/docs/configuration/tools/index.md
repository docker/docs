---
title: "Tool Configuration"
description: "Complete reference for configuring built-in tools, MCP tools, and Docker-based tools."
keywords: docker agent, ai agents, configuration, yaml, tool configuration
linkTitle: "Tool Config"
weight: 50
canonical: https://docs.docker.com/ai/docker-agent/configuration/tools/
aliases:
  - /ai/docker-agent/reference/toolsets/
---

## Built-in Tools

Built-in tools are included with Docker Agent and require no external dependencies. Add them to your agent's `toolsets` list by `type`. Each tool's dedicated page covers its full configuration options, available operations, and examples.

| Type | Description | Page |
| --- | --- | --- |
| `file` | Read, write, and edit individual files | [File](../../tools/file/index.md) |
| `filesystem` | Read, write, list, search, navigate | [Filesystem](../../tools/filesystem/index.md) |
| `git` | Read-only repository inspection (status, log, branches, show, blame) | [Git](../../tools/git/index.md) |
| `shell` | Execute shell commands synchronously | [Shell](../../tools/shell/index.md) |
| `background_jobs` | Run and manage long-running shell commands | [Background Jobs](../../tools/background-jobs/index.md) |
| `scheduler` | Schedule instructions to run at a time or on a recurring interval | [Scheduler](../../tools/scheduler/index.md) |
| `environment` | Report the OS and resolved shell (read-only, no arguments; subject to approval policy) | [Environment](../../tools/environment/index.md) |
| `datetime` | Current date and time in a model-chosen format and timezone (read-only) | [Date and Time](../../tools/datetime/index.md) |
| `calculator` | Exact arithmetic without code execution | [Calculator](../../tools/calculator/index.md) |
| `think` | Reasoning scratchpad | [Think](../../tools/think/index.md) |
| `random` | Random integers with agent-chosen inclusive bounds | [Random](../../tools/random/index.md) |
| `plan` | Shared persistent scratchpad for multi-agent collaboration | [Plan](../../tools/plan/index.md) |
| `session_context` | Reference a previous session as context (read-only) | [Session Context](../../tools/session_context/index.md) |
| `todo` | Task list management | [Todo](../../tools/todo/index.md) |
| `memory` | Persistent key-value storage (SQLite) | [Memory](../../tools/memory/index.md) |
| `tasks` | Persistent task database shared across sessions | [Tasks](../../tools/tasks/index.md) |
| `fetch` | HTTP `GET` requests with text/markdown/html output | [Fetch](../../tools/fetch/index.md) |
| `script` | Custom shell scripts as tools | [Script](../../tools/script/index.md) |
| `lsp` | Language Server Protocol integration | [LSP](../../tools/lsp/index.md) |
| `api` | Custom HTTP API tools | [API](../../tools/api/index.md) |
| `openapi` | Import every operation of an OpenAPI 3.x document as tools | [OpenAPI](../../tools/openapi/index.md) |
| `rag` | Retrieval-augmented generation over indexed sources | [RAG](../../tools/rag/index.md) |
| `model_picker` | Let the agent pick between several models per turn | [Model Picker](../../tools/model-picker/index.md) |
| `user_prompt` | Interactive user input | [User Prompt](../../tools/user-prompt/index.md) |
| `open_url` | Open a fixed URL in the user's default browser | [Open URL](../../tools/open-url/index.md) |
| `transfer_task` | Delegate to sub-agents (auto-enabled) | [Transfer Task](../../tools/transfer-task/index.md) |
| `background_agents` | Parallel sub-agent dispatch | [Background Agents](../../tools/background-agents/index.md) |
| `webhook` | Reliable notifications to a configured destination, with retries (Slack, Discord, Telegram, IFTTT, Teams, …) | [Webhook](../../tools/webhook/index.md) |
| `handoff` | Local conversation handoff to another agent in the same config (auto-enabled by `handoffs:`) | [Handoff](../../tools/handoff/index.md) |
| `a2a` | A2A remote agent connection | [A2A](../../tools/a2a/index.md) |
| `mcp_catalog` | Discover and activate remote MCP servers from the Docker MCP Catalog on demand | [MCP Catalog](../../tools/mcp-catalog/index.md) |

**Example:**

```yaml
toolsets:
  - type: filesystem
  - type: shell
  - type: background_jobs
  - type: think
  - type: todo
  - type: memory
    path: ./dev.db
```

## MCP Tools

Extend agents with external tools via the [Model Context Protocol](https://modelcontextprotocol.io/). For a standalone overview of the `mcp` toolset see the [MCP tool page](../../tools/mcp/index.md).

> [!TIP]
> **Reusable MCP definitions**
>
> Repeated MCP server definitions can be hoisted into the top-level `mcps:` section and referenced by name with `{type: mcp, ref: <name>}`. See [Reusable MCP Servers](../overview/index.md#reusable-mcp-servers-mcps).

### Docker MCP (Recommended)

Use `ref: docker:<name>` to run a catalog server through the MCP Gateway. See [Docker MCP](../../tools/mcp/index.md#docker-mcp-recommended) for examples and the property reference.

### Local MCP (stdio)

Use `command`, `args`, and `env` to run a local subprocess. See [Local MCP](../../tools/mcp/index.md#local-mcp-stdio) for the property reference; [auto-installation](#auto-installing-tools) can provide the command binary.

### Remote MCP (Streamable HTTP / SSE)

Use `remote.url` to connect to a hosted MCP server or Unix socket. See [Remote MCP](../../tools/mcp/index.md#remote-mcp-streamable-http--sse) for the property reference, and [Remote MCP Servers](../../features/remote-mcp/index.md) for OAuth recipes and public endpoints.

## Auto-Installing Tools

When configuring MCP or LSP tools that require a binary command, Docker Agent can **automatically download and install** the command if it's not already available on your system. This uses the [aqua registry](https://github.com/aquaproj/aqua-registry) — a curated index of CLI tool packages.

### How It Works

1. When a toolset with a `command` is loaded, Docker Agent checks if the command is available in your `PATH`
2. If not found, it checks the Docker Agent tools directory (`~/.cagent/tools/bin/`)
3. If still not found, it looks up the command in the aqua registry and installs it automatically

### Explicit Package Reference

Use the `version` property to specify exactly which package to install:

```yaml
toolsets:
  - type: mcp
    command: gopls
    version: "golang/tools@v0.21.0"
    args: ["mcp"]
  - type: lsp
    command: rust-analyzer
    version: "rust-lang/rust-analyzer@2024-01-01"
    file_types: [".rs"]
```

The format is `owner/repo` or `owner/repo@version`. When a version is omitted, the latest release is used.

### Automatic Detection

If the `version` property is not set, Docker Agent tries to auto-detect the package from the command name by searching the aqua registry:

```yaml
toolsets:
  - type: mcp
    command: gopls  # auto-detected as golang/tools
    args: ["mcp"]
```

### Extraction Safety

GitHub release archives and raw binaries are written through a rooted filesystem handle. Destination paths cannot escape the package directory through `..` or symlinks, including symlinks replaced during extraction. Relative symlinks contained within the package directory are allowed; absolute symlinks are rejected.

### Checksum Verification

Where the aqua registry includes a checksum manifest, downloaded binaries are verified against it before installation. Verification behaviour depends on the checksum type advertised:

- **Strong checksums (sha256, sha512, etc.)** — verified before the binary is installed. If the downloaded archive does not match, the install is aborted and an error is returned (fails closed).
- **Unsupported or weak checksum types (e.g. md5, sha1)** — skipped with a warning; installation proceeds without verification.
- **No manifest** — if no checksum is advertised in the registry entry, the binary is installed without verification.

### Disabling Auto-Install

**Per toolset** — set `version` to `"false"` or `"off"`:

```yaml
toolsets:
  - type: mcp
    command: my-custom-server
    version: "false"
```

**Globally** — set the `DOCKER_AGENT_AUTO_INSTALL` environment variable:

```bash
export DOCKER_AGENT_AUTO_INSTALL=false
```

### Environment Variables

| Variable                     | Default            | Description                                      |
| ---------------------------- | ------------------ | ------------------------------------------------ |
| `DOCKER_AGENT_AUTO_INSTALL`  | (enabled)          | Set to `false` to disable all auto-installation  |
| `DOCKER_AGENT_TOOLS_DIR`     | `~/.cagent/tools/` | Base directory for installed tools               |
| `GITHUB_TOKEN`               | —                  | GitHub token to raise API rate limits (optional) |

Installed binaries are placed in `~/.cagent/tools/bin/` and cached so they are only downloaded once.

> [!TIP]
> Auto-install supports both Go packages (via `go install`) and GitHub release binaries (via archive download). The aqua registry metadata determines which method is used.

## Experimental MCP Events

MCP Events push subscriptions (proposed SEP-3415) are disabled by default.
Enable them globally in `~/.config/cagent/config.yaml`:

```yaml
settings:
  experimental:
    mcp_events: true
```

Compatible servers expose event discovery, subscription, and cancellation tools.
Events enter the agent's recall/steering queue. Push delivery supports stdio and
Streamable HTTP; polling, webhooks, and legacy SSE are not supported.

Over Streamable HTTP, a subscription argument whose input schema property has an
`x-mcp-header` annotation is also sent as an `Mcp-Param-<name>` header on
`events/stream` requests, replacing any configured header of that name. The
annotation is valid only on `string`, `integer`, or `boolean` properties reached
from the schema root through `properties`, with a header name that is unique
(ignoring case). Events with invalid annotations are left out of event discovery
and subscription, and a warning is logged.
See [`examples/mcp-events`](https://github.com/docker/docker-agent/tree/main/examples/mcp-events)
for runnable demos.

## Experimental MCP Skills

MCP Skills (`io.modelcontextprotocol/skills`, SEP-2640) are disabled by default.
Enable them globally in `~/.config/cagent/config.yaml`:

```yaml
settings:
  experimental:
    mcp_skills: true
```

When an MCP server declares `resources` and the `io.modelcontextprotocol/skills`
extension under protocol `2026-07-28`, docker-agent integrates its skills into
the built-in skills system (`read_skill`, `read_skill_file`, and
`<available_skills>`) under origin-scoped `mcp:<server>/<uri>` identifiers.
Skill files are verified against their manifest size, SHA-256 digest, and YAML
frontmatter before entering model context, and are tagged as untrusted external
data without granting `allowed-tools` or local command expansion.
See [`examples/mcp-skills`](https://github.com/docker/docker-agent/tree/main/examples/mcp-skills)
for a runnable demo.

## Experimental MCP Tasks

MCP Tasks (`io.modelcontextprotocol/tasks`, SEP-2663) are disabled by default.
Enable them globally in `~/.config/cagent/config.yaml`:

```yaml
settings:
  experimental:
    mcp_tasks: true
```

When enabled over stdio or Streamable HTTP under protocol `2026-07-28`,
docker-agent advertises the `io.modelcontextprotocol/tasks` extension capability
on requests. If a compatible MCP server responds to `tools/call` with a
`CreateTaskResult` (`resultType: "task"`), docker-agent transparently polls
`tasks/get`, fulfills mid-flight `input_required` elicitation requests via
`tasks/update`, sends cooperative `tasks/cancel` on cancellation, and returns
the completed tool result to the model.

## Toolset Lifecycle

Long-running toolsets — local MCP servers (stdio), remote MCP servers (Streamable HTTP / SSE), and LSP servers — are managed by a single supervisor that can auto-reconnect them when they crash, time out, or drop their session. The `lifecycle` block on the toolset lets you tune that supervisor per toolset. It applies to every `type: mcp` and `type: lsp` toolset.

The simplest knob is `profile`, which picks a preset:

| Profile | Auto-restart | Use case |
| --- | --- | --- |
| `resilient` | Yes | Default. Exponential backoff on disconnect; the agent keeps running if the toolset is unavailable. Matches the historical Docker Agent behaviour. |
| `strict` | No | Fail-fast. Marks the toolset as required. Intended for CI / headless runs where a missing dependency should be a hard error. |
| `best-effort` | No | Single attempt, no retries. Good for experimental MCPs whose flakiness should not amplify into a restart loop. |

```yaml
toolsets:
  - type: mcp
    ref: docker:duckduckgo
    lifecycle:
      profile: resilient   # default; shown here for clarity

  - type: lsp
    command: gopls
    file_types: [".go"]
    lifecycle:
      profile: strict

  - type: mcp
    ref: docker:openbnb-airbnb
    lifecycle:
      profile: best-effort
```

### Tuning the defaults

Any field set on `lifecycle` overrides the profile preset, so you can mix-and-match: pick a profile and only override the knobs you care about.

```yaml
toolsets:
  - type: mcp
    command: docker
    args: ["mcp", "gateway"]
    lifecycle:
      profile: resilient
      max_restarts: 10        # keep trying longer than the default of 5
      backoff:
        initial: 500ms
        max: 1m
        multiplier: 2
        jitter: 0.2           # 20% random offset to avoid thundering-herd retries
```

| Property | Type | Description |
| --- | --- | --- |
| `profile` | string | One of `resilient` (default), `strict`, `best-effort`. Picks defaults for every other field. |
| `restart` | string | When the supervisor should reconnect after a disconnect: `never`, `on_failure` (default), or `always`. For **remote** MCP toolsets (Streamable HTTP / SSE), `on_failure` is automatically promoted to `always` so idle-timeout closes reconnect gracefully — `never` is still honored. |
| `max_restarts` | int | Maximum consecutive restart attempts before the toolset is marked `Failed`. `0` uses the profile default (5); `-1` means unlimited. |
| `backoff.initial` | duration | First wait between attempts (Go duration: `500ms`, `1s`, …). Default: `1s`. |
| `backoff.max` | duration | Cap on the wait between attempts. Default: `32s`. |
| `backoff.multiplier` | number | Multiplier applied each attempt. Default: `2`. |
| `backoff.jitter` | number | Fraction (0..1) of the computed delay applied as a uniform random offset. `0` disables jitter (default). |
| `required` | boolean | Marks the toolset as critical. Today this is informational; a future eager-startup phase will refuse to start the agent when a required toolset cannot reach Ready. Defaults to `true` under `strict`, `false` otherwise. |
| `startup_timeout` | duration | Cap on the initial connect+initialize duration. Enforced since v1.94.0: on expiry the toolset stays stopped and the runtime retries on the next turn. |
| `call_timeout` | duration | Cap on an individual tool call, including a reconnect and retry when the server [did not accept the call](../../tools/mcp/index.md#lifecycle-auto-restart-profiles). Enforced: on expiry the call is cancelled and surfaced to the model as a tool error; cancellation is propagated to the server. `0`/unset means no timeout — opt-in only, no profile default. |

> [!NOTE]
> **`required` is not yet enforced**
>
> `required` is informational and does not prevent an agent from starting when a toolset is unavailable.

### Inspecting and restarting toolsets at runtime

The TUI exposes the supervisor through two slash commands:

- `/tools` — the unified tools dialog. Its top section lists every toolset on the current agent with its lifecycle state (`Stopped`, `Starting`, `Ready`, `Degraded`, `Restarting`, `Failed`), restart count, and last error; its bottom section lists every tool the agent can call, grouped by category. Use this to answer both "what can the agent do?" and "is anything degraded?" with one command.
- `/toolset-restart <name>` — force the supervisor to reconnect the named toolset. Useful after completing OAuth, when a remote MCP server has been redeployed, or when an LSP like `gopls` is stuck.

See the [TUI reference](../../features/tui/index.md) for the full list of slash commands.

See [`examples/lifecycle.yaml`](https://github.com/docker/docker-agent/blob/main/examples/lifecycle.yaml) for a complete lifecycle configuration example.

## TOON-Encoded Tool Outputs

Many MCP servers return verbose JSON responses that consume a lot of context budget. The `toon` field on a toolset transparently re-encodes matching tools' top-level JSON object output as [TOON](https://github.com/alpkeskin/gotoon) — a compact, model-friendly key/value format — before the result is shown to the model.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    toon: ".*"          # toonify every tool from this MCP server
  - type: mcp
    command: my-server
    toon: "list_.*,get_.*" # only toonify list_/get_ tools
```

| Property | Type   | Description |
| -------- | ------ | ----------- |
| `toon`   | string | Comma-delimited regular expressions matching tool names whose top-level JSON object output should be re-encoded as TOON. Top-level arrays, non-null scalars, invalid JSON, and non-matching outputs pass through unchanged. A matching tool returning JSON `null` currently produces empty output. |

When a tool's output is not valid JSON, it is returned unchanged — TOON encoding is best-effort and never breaks tools that emit plain text.

> [!NOTE]
> **When to use TOON**
>
> TOON can reduce payload size for MCP tools returning JSON objects, including objects containing arrays of records. Top-level arrays currently pass through unchanged. It works best when the schema is regular; one-off responses with deeply nested or heterogeneous shapes may benefit less.

## Per-Toolset Model Routing

The `model` field on a toolset overrides which LLM is invoked for the **next turn** after a tool from that toolset returns — letting you process simple tool results (file reads, knowledge-base lookups, shell stdout) with a cheaper or faster model while keeping the agent's primary model for reasoning.

```yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-5-5
  fast:
    provider: anthropic
    model: claude-haiku-4-5

agents:
  root:
    model: primary
    toolsets:
      - type: filesystem
        model: fast            # process file reads with the fast model
      - type: shell
        model: fast            # ditto for shell stdout
      - type: mcp
        ref: docker:github-official
        model: openai/gpt-4o-mini  # inline provider/model also works
```

| Property | Type   | Description |
| -------- | ------ | ----------- |
| `model`  | string | Model used for the LLM turn that processes tool results from this toolset. Either a name from the `models:` section or an inline `provider/model` (e.g. `openai/gpt-4o-mini`). The override is **one-shot**: subsequent turns return to the agent's primary model. |

When multiple tool calls in a single turn come from toolsets with different `model` overrides, the runtime picks the override of the **first** tool call that has one set. See [`examples/per_tool_model_routing.yaml`](https://github.com/docker/docker-agent/blob/main/examples/per_tool_model_routing.yaml) for a complete configuration.

## Tool Filtering

Toolsets may expose many tools. Use the `tools` property to whitelist only the ones your agent needs. This works for any toolset type — not just MCP:

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    tools: ["list_issues", "create_issue", "get_pull_request"]
  - type: filesystem
    tools: ["read_file", "search_files_content"]
  - type: shell
    tools: ["shell"]
```

> [!TIP]
> Filtering tools improves agent performance — fewer tools means less confusion for the model about which tool to use.

## Tool Instructions

Add context-specific instructions that get injected when a toolset is loaded:

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    instruction: |
      Use these tools to manage GitHub issues.
      Always check for existing issues before creating new ones.
      Label new issues with 'triage' by default.
```

By default, the `instruction:` field **replaces** the toolset's built-in instructions (if any). To keep the built-in guidance and add your own rules on top, include the `{ORIGINAL_INSTRUCTIONS}` placeholder anywhere in your instruction text. At runtime it expands to the toolset's default instructions:

```yaml
toolsets:
  # Enrich: keep built-in instructions, then add your own rules
  - type: filesystem
    instruction: |
      {ORIGINAL_INSTRUCTIONS}

      ## Project-specific rules
      - Never modify files outside the `src/` directory.
      - Always create a backup before overwriting a file.

  # Enrich: prepend your rules before the built-in instructions
  - type: shell
    instruction: |
      Important: only run commands inside the project root.
      {ORIGINAL_INSTRUCTIONS}

  # Replace: omit the placeholder to discard built-in instructions entirely
  - type: mcp
    ref: docker:github-official
    instruction: |
      Only read GitHub issues. Never create, edit, or close anything.
```

Three patterns at a glance:

| Pattern | Description |
| --- | --- |
| `{ORIGINAL_INSTRUCTIONS}` then your text | Append your rules after the defaults |
| Your text then `{ORIGINAL_INSTRUCTIONS}` | Prepend your rules before the defaults |
| No placeholder | Replace the defaults entirely |

See [`examples/toolset_instructions.yaml`](https://github.com/docker/docker-agent/blob/main/examples/toolset_instructions.yaml) for a complete example.

## Deferred Tool Loading

Expose tool definitions to the model on demand to reduce prompt size. Deferred toolsets still start normally, including their MCP server processes, but their tool definitions stay hidden until activated. This is useful for large toolsets, such as an MCP server with hundreds of tools; it does not delay server startup.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    defer: true
  - type: mcp
    ref: docker:slack
    defer: true
  - type: filesystem
```

Or defer specific tools within a toolset:

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    defer:
      - "list_issues"
      - "search_repos"
```

When `defer` is a list of tool names, only those specific tools are deferred; all other tools in the toolset load eagerly. Setting `defer: true` defers the entire toolset.

### Tool Discovery with `search_tool`

When an entire toolset is deferred (`defer: true`), the deferred toolset exposes two built-in tools to the agent:

- **`search_tool`** — Discover available deferred tools by keyword. The search uses **fuzzy matching** against both tool names and descriptions: all characters of the query must appear in the target string in order (but not necessarily adjacently), so a query like `"crfil"` matches `"create_file"`. Returns a list of matching tool names with descriptions.
- **`add_tool`** — Activate a discovered tool by name so it becomes available for use.

These tools let the agent browse a large toolset on-demand without activating every tool upfront.

See [`examples/deferred.yaml`](https://github.com/docker/docker-agent/blob/main/examples/deferred.yaml) for a complete example.

### Provider-Native Tool Search (OpenAI)

On OpenAI models that support it, the deferred catalog can instead be searched by OpenAI's hosted [tool search](https://developers.openai.com/api/docs/guides/tools-tool-search). Opt in per model with `provider_opts.native_tool_search`:

```yaml
models:
  gpt:
    provider: openai
    model: gpt-5.6-sol
    provider_opts:
      native_tool_search: true
```

Every deferred tool is then declared to the API with `defer_loading: true` next to a server-executed `tool_search` tool, so the model discovers and calls deferred tools directly, without a `search_tool`/`add_tool` round trip. `search_tool` and `add_tool` stay available. Toolset `tools`, `read_only`, and skill allow-lists apply to the catalog exactly as they do to regular tools, and so do permissions.

The option is ignored, and the legacy behaviour kept, for models without support (only `openai` models that support deferred tools qualify; the `chatgpt` provider and OpenAI-compatible endpoints, including `openai` with a custom `base_url` or `OPENAI_BASE_URL`, do not), on Chat Completions requests, and on fallback models without the option. Agents using `code_mode_tools` keep the legacy behaviour: wrapped tools are reachable through `run_tools_with_javascript`, while todo and repeatable tools remain directly callable.

Native search also enables ordered response replay, including encrypted reasoning. For native-only workflows, tell the agent to prefer native tool search over `search_tool`/`add_tool`; those tools remain available for fallback models.

See [`examples/deferred_native_tool_search.yaml`](https://github.com/docker/docker-agent/blob/main/examples/deferred_native_tool_search.yaml) for a complete example.

## Combined Example

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-5-5
    description: Full-featured developer assistant
    instruction: You are an expert developer.
    toolsets:
      # Built-in tools
      - type: filesystem
      - type: shell
      - type: think
      - type: todo
      - type: memory
        path: ./dev.db
      - type: user_prompt
      # LSP for code intelligence
      - type: lsp
        command: gopls
        file_types: [".go"]
      # Custom scripts
      - type: script
        shell:
          run_tests:
            description: Run the test suite
            cmd: task test
          lint:
            description: Run the linter
            cmd: task lint
      # Custom API tool
      - type: api
        api_config:
          name: get_status
          method: GET
          endpoint: "https://api.example.com/status"
          instruction: Check service health
      # Docker MCP tools
      - type: mcp
        ref: docker:github-official
        tools: ["list_issues", "create_issue"]
      - type: mcp
        ref: docker:duckduckgo
      # Remote MCP
      - type: mcp
        remote:
          url: "https://internal-api.example.com/mcp"
          transport_type: "streamable"
          headers:
            Authorization: "Bearer ${env.INTERNAL_TOKEN}"
```

> [!WARNING]
> **Toolset Order Matters**
>
> If multiple toolsets provide a tool with the same name, the first one wins. Order your toolsets intentionally.
