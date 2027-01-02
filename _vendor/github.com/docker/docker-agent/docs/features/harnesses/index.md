---
title: "Coding Harnesses"
description: "Delegate coding tasks to external AI coding CLIs (Claude Code, Codex, opencode, pi, Command Code, Antigravity) as sub-agents."
keywords: docker agent, ai agents, features, coding harnesses
weight: 50
canonical: https://docs.docker.com/ai/docker-agent/features/harnesses/
---

## Overview

A **harness** agent delegates its work to an external coding CLI — `claude` (Claude Code), `codex` (OpenAI Codex), `opencode`, `pi`, `cmd` (Command Code), or `agy` (Antigravity) — instead of calling a model API directly. The external CLI drives the coding loop while Docker Agent provides orchestration, hooks, permissions, and distribution.

## Prerequisites

The external CLI must be installed and available on `PATH` before starting Docker Agent:

| Harness type | Required binary | Install |
| --- | --- | --- |
| `claude-code` | `claude` | [docs.anthropic.com/en/docs/claude-code](https://docs.anthropic.com/en/docs/claude-code) |
| `codex` | `codex` | [github.com/openai/codex](https://github.com/openai/codex) |
| `opencode` | `opencode` | [opencode.ai](https://opencode.ai) |
| `pi` | `pi` | Refer to the `pi` CLI documentation for installation instructions. |
| `command-code` | `cmd` | [commandcode.ai](https://commandcode.ai) |
| `antigravity` | `agy` | Refer to the Antigravity CLI (`agy`) documentation for installation instructions. |

Docker Agent will report an error at session start if the required binary is not found. The `claude-code` harness additionally needs the CLI to be logged in — see [Authentication](#authentication-claude-subscription-no-api-key) below.

## Configuration

Add a `harness:` block to any agent definition to make it harness-backed:

```yaml
agents:
  coder:
    description: A Claude Code harness agent
    harness:
      type: claude-code
```

Harness agents do **not** need a `model:` field — the external CLI manages its own model selection.

### Field Reference

| Field | Applies to | Type | Description |
| --- | --- | --- | --- |
| `type` | all | string | **Required.** One of `claude-code`, `codex`, `opencode`, `pi`, `command-code`, `antigravity` |
| `model` | all | string | Optional model override forwarded to the CLI. When omitted, the CLI uses its own default model. |
| `effort` | `claude-code`, `command-code`, `codex`, `pi`, `antigravity` | string | Reasoning effort level: `low` \| `medium` \| `high` \| `xhigh` \| `max` (`codex` supports `low`–`xhigh`; `pi` supports `none`, `minimal`, `low`–`max`). When omitted, the CLI uses its own default. |
| `agent` | `opencode` | string | opencode agent profile name |
| `thinking` | `opencode` | boolean | Enable extended thinking — forwarded as `--thinking` |

### Claude Code

```yaml
agents:
  coder:
    description: Claude Code coding agent
    harness:
      type: claude-code
      model: claude-sonnet-5-5 # optional: alias (sonnet, opus, haiku) or full model ID
      effort: high # low | medium | high | xhigh | max
```

- `model` accepts whatever the `claude` CLI accepts for `--model`: an alias
  like `sonnet`, `opus`, or `haiku`, or a full model ID like
  `claude-sonnet-5-5`. Omit it to use Claude Code's own default model. This is
  **not** a Docker Agent `provider/model` reference — the harness model never
  goes through Docker Agent's model providers or routing.
- `effort` is forwarded as `--effort` and must be one of `low`, `medium`,
  `high`, `xhigh`, or `max`. Omit it to use Claude Code's own default. In the
  TUI, `/effort` and <kbd>Shift</kbd>+<kbd>Tab</kbd> change it for the
  following turns of the session (`command-code` and `antigravity` harnesses too).
- Session titles come from the CLI as well, since a harness agent has no
  model: Docker Agent runs `claude --print` once on the `haiku` model, with
  no tools, MCP servers or saved session, to title a new session.

#### Authentication (Claude subscription, no API key)

The `claude-code` harness runs the official CLI with the CLI's **own login**.
A Claude (claude.ai) subscription sign-in is all it needs — no
`ANTHROPIC_API_KEY` and no Docker Agent model credential are required for the
harness agent itself. Log in once:

```bash
$ claude auth login --claudeai   # interactive, opens a browser
$ claude auth status --text      # verify the login
```

The login is stored per OS user by the CLI (in its own configuration and, on
macOS, the keychain) and is found via `HOME` and the process environment. Run
the login **as the same OS user and environment that run `docker agent`** — a
login made under another user, container, or `sudo` context is invisible to
the harness. Docker Agent never reads, copies, or stores the CLI's tokens; it
only launches `claude`, which authenticates itself.

If the CLI is not logged in when a harness agent runs, the `claude` subprocess
fails at session start and the agent reports a harness error — Docker Agent
never opens a browser or starts a login on its own. Diagnose and fix with:

```bash
$ docker agent doctor ./agent.yaml   # checks install + login for claude-code harness files
$ docker agent setup                 # pick "Claude Code harness" to be walked through it
```

`docker agent doctor <file>` probes the CLI only when the file declares a
`claude-code` harness, and reports installation, version, and safe login
metadata (auth method, API provider, subscription type — never your email,
organization, or tokens). `docker agent setup` offers to run the official
`claude auth login --claudeai` for you (only after you confirm) and writes a
ready-to-run `claude-code-agent.yaml`.

> [!WARNING]
> **The harness bypasses Claude Code's permission prompts**
>
> Docker Agent runs the CLI non-interactively with its own tools and passes
> `--dangerously-skip-permissions`: Claude Code edits files and runs commands
> without asking. Only point a harness agent at a repository you trust, and
> prefer isolation — `docker agent run --worktree` runs it on an isolated git
> worktree, keeping its changes off your checkout (a worktree with work, or
> from a non-interactive run, is kept for inspection per the normal cleanup
> rules). `docker agent run --sandbox` does not automatically carry the
> `claude` CLI or its login into the sandbox, so it cannot isolate the
> harness unless the sandbox image is separately provisioned and
> authenticated.

#### Questions and plan approval

When you can answer, Claude Code's own questions reach you as an elicitation
form, like an MCP server's: in the TUI, through the API server's
`elicitation_request` events, or in any client that answers elicitations.

- **`AskUserQuestion`**: one form per call, with each option's description
  under it. You pick one option of a single-choice question and check any of
  a multiple-choice one (<kbd>Space</kbd> toggles). A free answer replaces
  the choices, like Claude Code's "Other". If you decline or dismiss the
  form, Claude Code learns that you did not answer.
- **Plan approval** (`ExitPlanMode`): you see the plan and choose to proceed
  or keep planning. Optional feedback goes back to Claude Code when you keep
  planning.

Docker Agent serves these prompts to the CLI through
`--permission-prompt-tool`, from an MCP server on loopback that lives for one
turn and requires a per-turn token. Other tools still run without asking.
Non-interactive sessions (`serve mcp`, A2A, background agents) keep the
previous behavior: Claude Code asks in plain text and ends its turn.
`docker agent run --exec` answers no forms, so it declines them and Claude
Code carries on without an answer.

### Codex

```yaml
agents:
  coder:
    description: Codex coding agent
    harness:
      type: codex
      model: o4-mini     # optional model override
      effort: high       # optional: low | medium | high | xhigh
```

Codex runs through its documented `codex exec --json` interface. A successful
turn must emit `turn.completed`; `turn.failed`, malformed JSON, and incomplete
streams are reported as errors. Reconnection warnings alone do not fail a turn.
Each JSON event may contain up to 16 MiB; larger events are rejected without
waiting for the CLI to finish writing them. The CLI is launched directly,
without a shell. Error messages omit stderr and raw stream contents to avoid
exposing credentials or tool output.

A thread ID reported during a failed or canceled first turn is retained for
follow-up turns. Docker Agent does not automatically retry a failed turn:
the CLI may already have changed files or run commands.

### opencode

```yaml
agents:
  coder:
    description: opencode coding agent
    harness:
      type: opencode
      agent: my-profile  # optional agent profile
      thinking: true     # enable extended thinking
```

### Command Code

```yaml
agents:
  coder:
    description: Command Code coding agent
    harness:
      type: command-code
      model: my-model # optional model override, forwarded as --model
      effort: high    # low | medium | high | xhigh | max
```

The `command-code` harness runs the `cmd` binary non-interactively. `model`
and `effort` are optional; when omitted, the CLI uses its own defaults.

### Antigravity

```yaml
agents:
  coder:
    description: Antigravity coding agent
    harness:
      type: antigravity
      model: gemini-4-hydrogen # optional: base model family or variant ID from `agy models`
      effort: high             # optional: low | medium | high | xhigh | max (model-dependent)
```

The `antigravity` harness runs the `agy` binary non-interactively with
`--dangerously-skip-permissions --output-format stream-json`. `model` and
`effort` are optional; when omitted, the CLI uses its own defaults.

Available effort levels vary by model and account. Docker Agent discovers the
confirmed tiers for a configured `model` via `agy models`:

- Interactive effort switching (`/effort` and <kbd>Shift</kbd>+<kbd>Tab</kbd>)
  is enabled when `model` matches a multi-tier model family (such as
  `gemini-4-hydrogen`) or one of its tier-suffixed variants (such as
  `gemini-4-hydrogen-high`) reported by `agy models`.
- When an explicit `effort` is configured or switched on a confirmed
  tier-suffixed model ID, Docker Agent normalizes `--model` to its base family
  before passing `--effort` so `agy` does not reject a conflicting tier suffix.
  When `effort` is omitted, the configured model ID is passed verbatim.
- When `model` is omitted, does not expose multiple effort tiers (for example
  `gemini-pro-orchestrator`), or `agy models` cannot be queried, interactive
  effort switching is disabled rather than offering tiers the CLI would reject.
  Any `effort` set directly in YAML is still forwarded as `--effort`.

## What Does NOT Work

Harness agents bypass the Docker Agent model pipeline entirely. As a result:

- **Docker Agent toolsets are inactive.** The external CLI provides its own tools — filesystem, shell, etc. Any `toolsets:` defined on a harness agent are silently ignored.
- **`model:` routing is unavailable.** The harness CLI manages model selection; Docker Agent's `models:` configuration and routing rules do not apply to harness agents.
- **A harness agent cannot receive a handoff.** An agent that names one in `handoffs` or `force_handoff` is refused at startup. List the harness agent in `sub_agents` instead.
- **Token usage tracking depends on the external CLI.** Docker Agent records usage when the CLI reports it (Claude Code and Codex both report usage data). If the CLI does not emit usage data, the session will show zero token usage.

> [!WARNING]
> **No Docker Agent toolsets inside a harness**
>
> Do not configure `toolsets:` on a harness agent — they are silently ignored. If you need Docker Agent toolsets alongside external coding capabilities, use a standard sub-agent with `transfer_task` rather than a harness.

## Execution Capabilities

The Agent Inspector and runtime `team_info` roster distinguish native execution
from harness execution. Harness profiles report tools as `harness-reported` and
approval ownership as `external`: tool events describe actions performed by the
CLI, not calls approved by Docker Agent's tool dispatcher. This does not imply
that the external CLI's own approval prompts are enabled.

Harness execution does not support Docker Agent's native budget enforcement,
compaction of the external CLI's conversation or mid-turn steering. A manual
compaction hook may summarize Docker Agent's stored transcript, but cannot
compact the harness's retained conversation. Usage reports remain available,
but they are not native budget counters. Profiles describe each agent's own
execution; native orchestration does not extend these controls to a delegated
harness. A missing capability profile, such as
from an older remote server, means unknown—not native or unsupported. See
[Execution capabilities](../api-server/index.md#execution-capabilities) for the
wire fields.

## Hook Behavior

Lifecycle hooks and `before_llm_call` / `after_llm_call` still run on harness
agents. `before_llm_call` runs before the prompt is forwarded to the external CLI
and can block or rewrite the run; `after_llm_call` fires after the CLI returns its
final response. Transient additional context from native session, prompt and
turn-start hooks is not forwarded into the harness conversation. Reported
harness tool events do not pass through native pre/post-tool approval hooks.

The `model_id` field in hook payloads is set to the harness label (e.g. `claude-code`) rather than a canonical `provider/model` string. This applies to `before_llm_call`, `after_llm_call`, and any other event that carries `model_id`.

See [Hooks](../../configuration/hooks/index.md) for the full hook reference.

## Recipe: Root Harness Agent

The simplest setup: a single root agent that hands everything to Claude Code.
No `models:` section, no API key — the CLI's subscription login does the work.
This is exactly the file `docker agent setup` generates for the Claude Code
harness path (as `claude-code-agent.yaml`).

```yaml
# claude-code-agent.yaml
agents:
  root:
    description: Claude Code running on your Claude subscription
    harness:
      type: claude-code
      effort: medium # low | medium | high | xhigh | max; omit for the Claude Code default
      # model: claude-sonnet-5-5   # optional; omit for the Claude Code default
```

```bash
$ docker agent run claude-code-agent.yaml
$ docker agent doctor claude-code-agent.yaml   # verify the CLI is installed and logged in
```

## Recipe: Orchestrator + Harness Sub-Agents (Sequential)

An orchestrator plans the work and delegates to specialized harness agents one at a time. Each coding agent runs in its own sub-session and reports results back.

```yaml
# examples/coding_harnesses.yaml

models:
  claude:
    provider: anthropic
    model: claude-sonnet-5-5

agents:
  root:
    model: claude
    description: Orchestrator that plans and delegates coding tasks
    instruction: |
      You are a project orchestrator. Break down coding requests into
      focused tasks and delegate each task to the most appropriate
      coding agent. Collect results and synthesize a final summary.
    sub_agents:
      - claude-coder
      - codex-coder

  claude-coder:
    description: Claude Code specialist for complex refactors
    harness:
      type: claude-code
      model: claude-sonnet-5-5
      effort: xhigh

  codex-coder:
    description: Codex specialist for code generation
    harness:
      type: codex
```

Only the orchestrator's `model: claude` needs an Anthropic API key — the
`claude-coder` harness agent authenticates through the CLI's own subscription
login.

The root agent calls `transfer_task` to send work to a harness sub-agent, waits for the result, and continues. See the [full example on GitHub](https://github.com/docker/docker-agent/blob/main/examples/coding_harnesses.yaml).

## Recipe: Parallel Harness Dispatch

Combine the `background_agents` toolset with harness sub-agents to dispatch multiple coding tasks simultaneously:

```yaml
# examples/coding_harness_background_agents.yaml

models:
  claude:
    provider: anthropic
    model: claude-sonnet-5-5

agents:
  root:
    model: claude
    description: Orchestrator that fans out coding tasks in parallel
    instruction: |
      Use background agents to run multiple coding tasks at once.
      Dispatch all tasks, then collect results when each finishes.
    sub_agents:
      - claude-coder
      - codex-coder
    toolsets:
      - type: background_agents

  claude-coder:
    description: Frontend specialist (Claude Code)
    harness:
      type: claude-code
      effort: medium

  codex-coder:
    description: Backend specialist (Codex)
    harness:
      type: codex
```

The orchestrator calls `run_background_agent` for each task, monitors progress with `list_background_agents`, and collects results with `view_background_agent`. See the [full example on GitHub](https://github.com/docker/docker-agent/blob/main/examples/coding_harness_background_agents.yaml).

For the general background agents reference, see [Background Agents](../../tools/background-agents/index.md).

## See Also

- [Multi-Agent Systems](../../concepts/multi-agent/index.md) — orchestration patterns
- [Background Agents](../../tools/background-agents/index.md) — parallel task dispatch
- [Hooks](../../configuration/hooks/index.md) — auditing and policy enforcement
- [Agent Configuration](../../configuration/agents/index.md) — full agent schema reference
