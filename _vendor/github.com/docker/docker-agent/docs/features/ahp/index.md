---
title: "Agent Host Protocol"
description: "Expose Docker Agent agents to any Agent Host Protocol (AHP) client, with state shared across every connected UI."
keywords: docker agent, ai agents, features, agent host protocol, ahp
weight: 66
canonical: https://docs.docker.com/ai/docker-agent/features/ahp/
---

## Overview

The `docker agent serve ahp` command runs Docker Agent as an
[Agent Host Protocol](https://microsoft.github.io/agent-host-protocol/) (AHP)
host. AHP is a JSON-RPC protocol over WebSocket. The host owns the state of
every session and chat and sends each change to every subscribed client. A
desktop, a phone and a script can follow the same conversation, and any of
them can approve a tool call.

Use any AHP client: the
[client libraries](https://microsoft.github.io/agent-host-protocol/guide/clients)
cover TypeScript, Rust, Kotlin, Swift, Go and .NET.

> [!WARNING]
> **Early AHP support**
>
> This release covers the protocol's stable root, session, chat, terminal and
> resource watch channels, apart from what's listed under
> [Current limitations](#current-limitations).

## Usage

```bash
$ docker agent serve ahp ./agent.yaml --safety balanced
Tool safety policy of root: balanced (source: command line)
Listening on 127.0.0.1:8085
AHP endpoint: ws://127.0.0.1:8085
```

See the [CLI reference](../cli/index.md#docker-agent-serve-ahp) for all flags.

## How agents map to AHP

| AHP                 | Docker Agent                                                                       |
| ------------------- | ---------------------------------------------------------------------------------- |
| Agent provider      | An agent of the team (`--agent` limits the host to one). The team's default agent is the default provider. |
| Session             | Created with `createSession`, in the folder the client picks (its first working directory), or the server's working directory. It starts with one default chat and lists the agent's tools and MCP servers. |
| Chat                | One conversation with the agent. Add chats with `createChat`, reorder them with `moveChat`, and remove them with `disposeChat`; the default chat lasts as long as its session. |
| Models              | Each agent offers the models of its configuration. A message's `model` switches the chat's agent to that model. |
| Attachments         | Files of the host, embedded files and images, text snippets, and other chats (as a transcript up to a turn) reach the agent with the message. |
| Turn                | A user message, then the assistant text, reasoning and tool calls that follow it. |
| Fork / side chat    | `createChat` with a `source` copies the conversation up to a turn into a new chat: a fork shows the copied turns, a side chat only gives them to the agent as context. |
| Truncate / resume   | `chat/truncated` cuts the conversation after a turn, for the agent too. `chat/turnResume` runs a failed turn again when its error allows it (model errors, rate limits, tool failures, a full context). |
| Queued / steering messages | Queued messages start the next turn once the current one ends. The host reads their attachments when it accepts the message. Steering messages reach the running turn; the host reports when the agent has read one, and refuses to withdraw it after that. |
| Agent questions     | MCP elicitations become input requests (`chat/inputRequested`). Forms that ask for credentials, and OAuth flows, are declined. The session's `inputNeeded` lists every open question and tool confirmation. |
| Tool confirmation   | A call the safety policy asks about waits as `pending-confirmation` until a client dispatches `chat/toolCallConfirmed`. The options are **Allow**, **Always allow** (for the rest of the chat) and **Deny**. |

The host budgets 64 MiB for materialized queued prompts across all sessions.
If a new message or edit would exceed that budget, the host rejects it and keeps
any previously accepted version.

It also budgets 64 MiB, across all sessions, for accepted client actions that it
has not finished carrying out. An action that would exceed that budget is
rejected with `host action effect queue byte budget exceeded` and changes
nothing.

Turns, resumes, and truncations that are still waiting to run, for example
behind a turn that is winding down, have a separate 64 MiB budget across all
sessions. A request that would exceed it is rejected with
`host runner work byte budget exceeded`. An already queued message stays queued
and starts once enough of the budget is free.

## Session settings

`resolveSessionConfig` describes one setting, `safety`: how tool calls are
approved (`strict`, `balanced`, `restricted`, `autonomous`), limited to
policies no looser than the server's. Set it in `createSession`, or change it
later with `session/configChanged`; it applies to every chat of the session.

## MCP servers

Every chat runs its own copy of the agent, with its own MCP servers and tools,
in the session's folder. Each session lists its agent's MCP toolsets as MCP
server customizations, with the state of its default chat's servers.
`session/mcpServerStartRequested` restarts a server in every chat of the
session. A session can't stop its servers or turn them off:
`session/mcpServerStopRequested`, `session/mcpServerBackgroundRequested` and
`session/customizationToggled` are rejected.

## Client tools

Tools that a client declares with `session/activeClientSet` are offered to the
agent in that session's chats. When the agent calls one, the call shows the
client as its contributor, the session lists it in `inputNeeded`, and the
agent waits until that client dispatches `chat/toolCallComplete`. The call
fails if the client leaves the session or disconnects. The safety policy does
not ask about these calls, since the client runs them; permission rules that
deny a tool still apply.

## Completions

Typing `@` in a message completes file paths in the session's folder;
choosing one attaches the file.

## Telemetry

The host advertises `ahp-otlp://traces`, `ahp-otlp://logs` and
`ahp-otlp://metrics` in `initialize`. Subscribers receive the host's spans, its
logs (Info and above) and its metrics as OTLP/JSON batches. When the server
runs with `--otel`, only traces are offered there, next to your own exporter.

## Workspace trust

The host publishes one host-wide setting, `workspaceTrust`, with the same shape
as VS Code's agent host: `{ "enabled": bool, "trustedUris": [folder URIs] }`.
Clients built for VS Code's host record your answer to their "trust this
folder?" prompt there, with `root/configChanged`.

While `enabled` is `false` (the default), sessions start in any folder. Once a
client turns it on, `createSession` and `resolveSessionConfig` refuse a folder
that isn't one of the trusted folders or under one. Sessions already running
are unaffected. Trust is kept in memory and resets to disabled when the server restarts.

## Terminals

`createTerminal` starts the user's shell (a login shell on macOS and Linux) on a
pseudo-terminal, in the server's working directory or the `cwd` the client
picks. Once workspace trust is enabled, terminals start only in trusted
folders. Every client sees the output, and any client can type into a terminal.
A terminal claimed by a session is disposed with the session. Command detection
isn't offered.

## Files

Clients can browse and read the host's files with `resourceList`,
`resourceResolve` and `resourceRead`, for example to pick a session's folder or
show a file. Reads aren't limited to trusted folders: anyone with the auth
token can already have the agent read any file. A read returns at most 4 MiB;
larger files come back as a byte range with their total size.

`resourceWrite`, `resourceMkdir`, `resourceDelete`, `resourceMove` and
`resourceCopy` change files anywhere while workspace trust is disabled, and only
in trusted folders once it's enabled. `resourceRequest` grants access on the
same terms. `createResourceWatch` reports changes under a file or folder,
optionally recursively and filtered by glob patterns; the watch ends when its
last subscriber leaves.

## Rejected actions

The host checks each action a client dispatches and rejects the ones it can't
honor. The reason names the action, for example
`chat/truncated is not supported by this host`. Run the server with `--debug`
to also log rejections and unsupported methods to
`~/.cagent/cagent.debug.log`.

## Reconnecting

The host keeps the most recent 4096 actions, up to 64 MiB. A client that
reconnects with `reconnect` receives the actions it missed. If the gap is older
than that, it receives fresh snapshots instead.

## Current limitations

- Sessions and chats are kept in memory and are lost when the server stops.
- A chat moves only within its session.
- Sessions have one working directory: `session/workingDirectorySet`,
  `session/workingDirectoryRemoved`, `session/workingDirectoryReplaced` and
  per-chat working directories are rejected.
- Background agents aren't published as background work or chats.
- Agents declare no protected resources, so `authenticate` has nothing to
  accept; tool results never wait for confirmation; edited tool input is
  rejected.
- Windowed delivery isn't offered. Every subscription uses ordinary delivery.
- Changesets, annotations, canvas, automations, search and TCP forwarding aren't
  offered: the protocol doesn't mark them stable yet.
