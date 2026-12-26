---
title: "AG-UI Protocol"
description: "Expose Docker Agent agents to user-facing applications through the AG-UI protocol, with any AG-UI client SDK."
keywords: docker agent, ai agents, features, ag-ui protocol
weight: 65
canonical: https://docs.docker.com/ai/docker-agent/features/ag-ui/
---

## Overview

The `docker agent serve ag-ui` command starts an HTTP server that speaks the
server side of the [AG-UI protocol](https://docs.ag-ui.com). An application
sends a `RunAgentInput` and receives the run as a stream of AG-UI events over
Server-Sent Events (SSE): assistant text, reasoning, tool calls and their
results, and the agent of a team that is currently working.

Any AG-UI client can talk to the agent, whatever its language: the
[AG-UI client SDKs](https://github.com/ag-ui-protocol/ag-ui) exist for
TypeScript, Python, Go and more. You don't write protocol code.

> [!WARNING]
> **Early AG-UI support**
>
> This release speaks [AG-UI 1.0](#protocol-version) and covers a streaming
> chat with [attachments](#attachments), [context](#context),
> [frontend tools](#frontend-tools), [shared state](#shared-state)
> (`--shared-state`) and, through interrupts, tool approval
> (`--tool-approval`) and MCP elicitation (`--elicitation`). See
> [Current limitations](#current-limitations).

## Usage

```bash
# Start an AG-UI server for an agent
$ docker agent serve ag-ui ./agent.yaml
Listening on 127.0.0.1:8084
AG-UI endpoint: http://127.0.0.1:8084/ag-ui

# Pick one agent of a team as the entry point
$ docker agent serve ag-ui ./team.yaml --agent reviewer

# Use an agent from an OCI registry, on another address
$ docker agent serve ag-ui myorg/agent:tag --listen 127.0.0.1:9090
```

## Flags

See the [CLI reference](../cli/index.md#docker-agent-serve-ag-ui) for all flags,
defaults, and shared runtime options.

## Endpoint

| Method | Path     | Description                                                          |
| ------ | -------- | -------------------------------------------------------------------- |
| `POST` | `/ag-ui` | Takes a `RunAgentInput` JSON body and answers with `text/event-stream` |

```bash
$ curl -N http://127.0.0.1:8084/ag-ui \
    -H 'Content-Type: application/json' \
    -d '{
      "threadId": "thread-1",
      "runId": "run-1",
      "protocolVersion": "1.0",
      "messages": [{"id": "msg-1", "role": "user", "content": "Hello"}],
      "tools": [], "context": [], "state": {}, "forwardedProps": {}
    }'
```

Each event is one SSE frame. Its `data` line is the AG-UI event as JSON:

```text
id: RUN_STARTED_1764345600000
data: {"type":"RUN_STARTED","timestamp":1764345600000,"threadId":"thread-1","runId":"run-1","protocolVersion":"1.0"}

id: TEXT_MESSAGE_START_1764345600120
data: {"type":"TEXT_MESSAGE_START","timestamp":1764345600120,"messageId":"56738741-aa2b-4dba-a1be-7f0e005043ce","role":"assistant"}

id: TEXT_MESSAGE_CONTENT_1764345600121
data: {"type":"TEXT_MESSAGE_CONTENT","timestamp":1764345600121,"messageId":"56738741-aa2b-4dba-a1be-7f0e005043ce","delta":"Hello!"}

id: TEXT_MESSAGE_END_1764345600300
data: {"type":"TEXT_MESSAGE_END","timestamp":1764345600300,"messageId":"56738741-aa2b-4dba-a1be-7f0e005043ce"}

id: RUN_FINISHED_1764345600301
data: {"type":"RUN_FINISHED","timestamp":1764345600301,"threadId":"thread-1","runId":"run-1","usage":[{"provider":"openai","model":"gpt-5-mini","inputTokens":812,"outputTokens":9,"totalTokens":821}]}
```

### Use an AG-UI client SDK

With the TypeScript client (`npm install @ag-ui/client`):

```ts
import { HttpAgent } from "@ag-ui/client";

const agent = new HttpAgent({
  url: "http://127.0.0.1:8084/ag-ui",
  threadId: "thread-1",
});
agent.messages = [{ id: "msg-1", role: "user", content: "Hello" }];

await agent.runAgent({}, {
  onTextMessageContentEvent: ({ event }) => process.stdout.write(event.delta),
});
```

## Threads and sessions

Each AG-UI thread is a Docker Agent session.

- An unknown `threadId` creates a session; a known one resumes it. Sessions are
  stored in the session database (`--session-db`), so a thread survives a
  server restart.
- The session ID is `ag-ui-` followed by the SHA-256 of the `threadId`, in
  hexadecimal. The session ID names files and directories, and two `threadId`s
  that differ only by case must not share them on a case-insensitive
  filesystem. Events carry the `threadId` the client sent.
- **The server-side session is the source of truth.** AG-UI clients resend the
  whole conversation on every run. The server reads only the messages that end
  `messages` (user messages, and the results of
  [frontend tools](#frontend-tools)) and ignores the rest of that history,
  including system and assistant messages. This is a known deviation from
  AG-UI 1.0, which has a producer treat `messages` as the complete history:
  reading it whole would let a client forge assistant turns and tool results.
- A message of a `role` AG-UI 1.0 does not define is dropped, wherever it
  is: the others are read as if it were absent, and the run starts with a
  `docker-agent.warning` that names its index and role
  (`messages[2]: message of unknown role "robot" dropped`), never its
  content.
- A run starts with at most 32 `docker-agent.warning` events about its input.
  One more then counts the others (`12 more warning(s) omitted`). The
  server's own notices (an ignored `state`, a late interrupt answer) are
  not part of that bound.
- A user message is identified by its `id`. Among the user messages that end
  `messages`, those up to the last one the thread already holds are history;
  the ones after it are new.
- The new user messages make the prompt of the run. Several of them are joined
  into one prompt, separated by a blank line, so `user_prompt_submit` hooks
  check all the text before any of it reaches the model.
  The thread remembers the `id` of each of them (session attribute
  `ag-ui.batches`), so any of them resent later is history.
- A prompt a hook blocked stays in the thread but never reaches the model:
  later runs leave it out of the history they send, attachments included.
- [Attachments](#attachments) are stored with the prompt. A message resent as
  history is not read again: its attachments are the stored ones.
- A run needs something to answer: a request without a new user message or
  frontend tool result is rejected with `400 Bad Request`
  (`no new user message for this thread`). The
  exception is a thread that still ends on a prompt, because its last run
  stored no output (it failed, or a hook blocked the prompt): resending the
  same messages submits that prompt again. It goes through the
  `user_prompt_submit` hooks again, and the thread keeps both submissions. A
  run that failed after storing output (for example after a tool call) is not
  retried this way; send a new user message.
- Only one run at a time per thread. A run on a thread that already has a run
  in progress is rejected with `409 Conflict`.
- A thread never resumes a session created another way (the TUI, the API
  server, A2A), even when its `threadId` is that session's ID. If the session
  ID derived from a `threadId` is already taken by such a session, the request
  is rejected with `409 Conflict` and that session is left untouched.
- Closing the connection cancels the run.

Before each resumed run, Docker Agent reapplies the selected agent's
`max_iterations`, `max_consecutive_tool_calls`, `max_old_tool_call_tokens` and
`max_tool_result_tokens`. The safety policy of a thread is preserved or
tightened to the server's policy, never relaxed.

## Protocol version

The server speaks AG-UI 1.0. Every `RUN_STARTED` it sends declares it:
`"protocolVersion": "1.0"`, on a new run, a resumed run and the run that
answers an abandoned interrupt alike. `@ag-ui/client` 1.0 accepts it without
a warning.

The `protocolVersion` of the `RunAgentInput` is the client's own declaration
(`@ag-ui/client` sends `"1.0"`):

| `protocolVersion`                         | What the server does                                               |
| ----------------------------------------- | ------------------------------------------------------------------ |
| Absent                                    | Serves the run: a client from before versions.                     |
| `1.0`                                     | Serves the run.                                                    |
| A newer minor (`1.7`)                     | Serves the run as 1.0. It starts with a `docker-agent.warning`.    |
| Not `MAJOR.MINOR` (`next`, `1.0.1`)       | Serves the run as 1.0, with a `docker-agent.warning`.              |
| Another major (`2.0`, `0.9`)              | `400 Bad Request`, before anything is stored.                      |
| Not a string, `null` included             | `400 Bad Request`, before anything is stored.                      |

## Event mapping

| Docker Agent runtime event              | AG-UI event                                                   |
| --------------------------------------- | ------------------------------------------------------------- |
| Run started / stopped                   | `RUN_STARTED` / `RUN_FINISHED`                                |
| Failed, canceled or cut-short run       | `RUN_ERROR`                                                   |
| Assistant text                          | `TEXT_MESSAGE_START` / `TEXT_MESSAGE_CONTENT` / `TEXT_MESSAGE_END` |
| Reasoning                               | `REASONING_START` / `REASONING_MESSAGE_START` / `REASONING_MESSAGE_CONTENT` / `REASONING_MESSAGE_END` / `REASONING_END` |
| Tool call being streamed by the model   | `TOOL_CALL_START` / `TOOL_CALL_ARGS`                          |
| Tool call dispatched / tool result      | `TOOL_CALL_END` / `TOOL_CALL_RESULT`                          |
| Hand-over to a sub-agent and back       | `STEP_STARTED` / `STEP_FINISHED` (`stepName` is the agent name) |
| Change of the [shared state](#shared-state) | `STATE_SNAPSHOT` / `STATE_DELTA`, before the `TOOL_CALL_RESULT` of the call that made it |
| Token usage of the run                  | `usage` of `RUN_FINISHED` / `RUN_ERROR` (see [Token usage](#token-usage)) |
| Token usage, warning, session title, model fallback | `CUSTOM`                                          |

Notes:

- Tools run on the server, except the [frontend tools](#frontend-tools) the
  client offers. Events of server tools show progress.
- The server ends every message, tool call and step it started before
  `RUN_FINISHED` or `RUN_ERROR`. Nothing follows either of them.
- Every tool call has a `TOOL_CALL_RESULT` before `RUN_FINISHED`, so a client
  finds no pending call. A call the model started but the runtime dropped
  (output token limit, refusal, failed stream, fallback) was never executed:
  its result is `(retracted: the call was not executed)`, frontend tools
  included. The
  exception is a run paused on an
  [interrupt](#tool-approval-interrupts): its calls without a result get it in
  the resumed run. The other exception is a dispatched call to a
  [frontend tool](#frontend-tools): the client runs it.
- A `toolCallId` names one call of the thread, threads from earlier versions
  included: a new call never takes an ID the client's history holds. Models reuse IDs from one turn to the next (`call_0` for tool calls parsed from text): a reused ID gets a
  suffix (`call_0-2`), since `@ag-ui/client` merges calls that share an ID.
- `RUN_FINISHED` means the run completed normally, or paused on an interrupt
  when it carries `outcome: {"type": "interrupt"}`. A run that leaves calls to
  frontend tools for the client to run carries
  `outcome: {"type": "success", "pendingToolCallIds": [...]}`. A run that was cut short
  ends with `RUN_ERROR`, whose `code` is:
  - `canceled` for a run canceled on the server. A client that disconnects
    cancels its run and receives nothing more.
  - the runtime error code when the runtime reported one;
  - the reason the run was stopped: `max_iterations`, `budget_exceeded`,
    `hook_blocked` or `loop_detected`;
  - `length` when the model reached its output token limit: the answer
    streamed so far is incomplete;
  - `refusal` when the model refused to answer;
  - `run_failed` otherwise.
- `CUSTOM` events are named `docker-agent.token_usage`, `docker-agent.warning`,
  `docker-agent.session_title`, `docker-agent.model_fallback` and
  `docker-agent.error`. Their `value` is the runtime event, in the format of the
  [API server](../api-server/index.md). `docker-agent.error` reports an error
  the run recovered from; it is sent just before `RUN_FINISHED`.

### Token usage

`RUN_FINISHED` and `RUN_ERROR` carry the token usage of the run in `usage`,
one entry per provider and model, as AG-UI 1.0 defines it:

```json
"usage": [
  {"provider": "anthropic", "model": "claude-sonnet-4-5", "inputTokens": 5210, "outputTokens": 384, "totalTokens": 5594, "cachedInputTokens": 4800},
  {"provider": "openai", "model": "gpt-5-mini", "inputTokens": 812, "outputTokens": 9, "totalTokens": 821}
]
```

- It sums every model response of the run: its sub-agents' (`transfer_task`)
  and the fallback models' included. A response reported after the terminal
  event, by a background agent, is not counted.
- A response that an Anthropic
  [server-side fallback](../../providers/anthropic/index.md#server-side-fallbacks) spread across
  models counts each hop on its own model. A hop the provider did not bill
  charged no token and is left out.
- A [compaction](../../guides/compaction/index.md) of the thread during the run is
  counted, on the model that wrote the summary.
- A hook evaluator's model call is counted when it reports its token counts,
  in an entry of its own: evaluators report the model name alone, so the
  entry has no `provider`.
- A compaction that produced no summary is not counted.
- `provider` is the provider of the model reference, lowercase, and `model`
  its name: `openai/gpt-5-mini` gives `openai` and `gpt-5-mini`.
- `inputTokens` counts every prompt token charged: cache reads and cache
  writes are part of it. `outputTokens` includes reasoning tokens.
  `totalTokens` is their sum.
- A count a provider left out of its report is not sent, and neither is
  `totalTokens` then: AG-UI forbids a zero without data. Gemini models can
  report the input without the output, or the reverse. One response without
  a count makes that count unknown for its model in the run; an entry left
  with no count is not sent.
- `cachedInputTokens`, `cacheWriteInputTokens` and `reasoningTokens` are the
  parts of those totals the provider reported. They are sent only when they
  are not zero: a provider that does not report a part cannot be told from
  one that reports zero, and AG-UI forbids a zero without data.
- A run paused on an [interrupt](#tool-approval-interrupts) reports its own
  responses; the resumed run reports only those made after the resume.
- A run without a model response (an abandoned interrupt, a cached answer)
  has no `usage`.

`CUSTOM` `docker-agent.token_usage` events are still sent after each
response: they carry what AG-UI has no place for, such as the cost and the
context window.

## Input validation

The request is validated before anything is stored or run. An invalid request
gets `400 Bad Request` with a JSON body, `{"error": "<reason>"}`, and changes
nothing: the same `threadId` still accepts a valid request.

| Field            | Rule                                                                      |
| ---------------- | ------------------------------------------------------------------------- |
| `threadId`       | Required, at most 256 bytes. Starts with a letter or digit and contains only letters, digits, `.`, `_` and `-` (a UUID qualifies). |
| `runId`          | Required, at most 256 bytes.                                               |
| `protocolVersion` | Absent, or a string: see [Protocol version](#protocol-version). Another major version is refused. |
| `messages`       | An array of objects, each with a string `role`. A message of a role AG-UI 1.0 does not define is dropped, with a warning (see [Threads and sessions](#threads-and-sessions)). Every other message needs an `id` of at most 256 bytes. The history must end with at least one user message, or with tool results in the last turn. Trailing user messages need distinct `id`s and non-empty content: a string, or a list of AG-UI 1.0 content parts (`text`, `image`, `audio`, `video`, `document`) with some text or at least one media part; a part of any other `type` is skipped (see [Attachments](#attachments)). Tool results of the last turn (since the user messages that started it) need a `toolCallId` (distinct, at most 256 bytes) and content of the same form; `error`, when set, must be a string. See [Attachments](#attachments) for the rules on parts. The `toolCallId` must name a call of the thread. The content of earlier messages is not read. |
| `tools`          | At most 128 tools, 256 KiB in all. Each tool is an object with a `name` of 1 to 64 letters, digits, `_` or `-`, distinct, not `__structured_output__` and not the name of a tool of an agent the thread's session can reach (the entry agent, its `handoffs`, `force_handoff` and `routing` targets, transitively), catalog tools included; a `description` of at most 8 KiB; and `parameters`, absent, empty (no parameters, as when absent) or a valid JSON schema with `"type": "object"` whose `$ref`s stay in the document. See [Frontend tools](#frontend-tools). |
| `state`          | Any JSON value; absent or `null` means `{}`. Read only with `--shared-state` (see [Shared state](#shared-state)), which accepts at most 256 KiB once encoded; otherwise a non-empty `state` of any size is ignored, and the run starts with a `docker-agent.warning`: `shared state is disabled on this server; the state was not given to the agent`. |
| `resume`         | Only with `--tool-approval` or `--elicitation`, to resolve interrupts: see [Tool approval](#tool-approval-interrupts) and [Elicitation](#elicitation-interrupts). Each entry needs an `interruptId` (distinct, at most 256 bytes) and a `status` of `resolved`, with a `payload` matching the interrupt's `responseSchema`, or `cancelled`, without a `payload`. |
| `context`        | Absent, or an array of at most 64 objects, each with a string `description` and a string `value`, at most 8 KiB each and 64 KiB in all once encoded as JSON. Other properties of an entry are ignored. `null` is refused: AG-UI 1.0 makes it an array. The AG-UI Go SDK client writes an unset `Context` as `null`, so set it to an empty slice. See [Context](#context). |
| `forwardedProps` | Accepted and ignored.                                                      |

`resume` is rejected rather than silently ignored when the server runs with
neither `--tool-approval` nor `--elicitation`, so a client finds out
immediately that a feature it relies on is missing. `state` is not:
`@ag-ui/client` sends it on every run, so rejecting it would lock out an
application that sets any state. A request with `resume` does not need to end
with a user message.

Other responses:

| Status | When                                                                              |
| ------ | --------------------------------------------------------------------------------- |
| `401`  | `--auth-token` is set and the bearer token is missing or wrong.                    |
| `403`  | No `--auth-token`, loopback listener, and the `Host` header is not a loopback name. |
| `409`  | The thread has a run in progress or paused on an interrupt, its session ID is taken by another kind of session, or a `resume` resolves an interrupt that is no longer pending (already resolved, or lost in a restart). |
| `413`  | The request body is larger than `--max-request-size` (32 MiB by default).          |
| `415`  | `Content-Type` is not `application/json`.                                          |
| `503`  | The server is shutting down.                                                       |

## Shutdown and restart

When the server is stopped it rejects new runs with `503`, closes the client
connections, cancels the runs in progress and waits up to 10 seconds for them
to stop, including the background agents of finished runs, which are stopped
once their run ends. A run that has not stopped by then (typically a tool that
ignores cancellation) is abandoned: the process exits without it.

- A client whose run was interrupted sees its stream end without
  `RUN_FINISHED` or `RUN_ERROR`. Treat a stream that ends that way as a failed
  run.
- Runs are not resumed at startup. The thread keeps what was stored before the
  interruption; output an abandoned run produced after that point is lost.
- Runs paused on an interrupt are canceled at shutdown: their paused calls are
  answered as canceled. After a restart, resolving their interrupt fails with
  `409 Conflict`.
- After a restart the thread accepts a new run. Send a new user message, or
  resend the same messages if the interrupted run had stored no output yet
  (see [Threads and sessions](#threads-and-sessions)).

## Authentication and network exposure

Loopback listeners may run without authentication. Non-loopback listeners
require `--auth-token`. Clients must send `Authorization: Bearer <token>`.

`--insecure-no-auth` lifts that requirement: anyone who can reach the address
can then start runs, and their tools execute on the server under its
[tool safety](#tool-safety) policy. Use it only on a network you trust.

Two checks protect a server from web pages the user visits:

- Requests must be sent with `Content-Type: application/json`. A browser only
  sends that header cross-origin after a CORS preflight, which fails unless the
  page's origin is allowed.
- A loopback listener without `--auth-token` only accepts a loopback `Host`
  (`localhost`, `127.0.0.1`, `[::1]`), which stops DNS-rebinding pages.

Browser access is off by default. Enable it with `--cors-origin`; it accepts
comma-separated literal origins or `~`-prefixed regular expressions. Allowed
origins may send the `Authorization`, `Content-Type` and `Accept` headers, and
those [forwarded to toolsets](#forwarding-request-headers-to-toolsets).
Preflight requests are answered without credentials. On a loopback listener
without `--auth-token`, any page served from an allowed origin can start runs.

```bash
$ docker agent serve ag-ui ./agent.yaml --auth-token "$AG_UI_TOKEN" \
    --cors-origin http://localhost:3000
```

## Forwarding request headers to toolsets

Toolset `headers` (remote MCP, `api`, `openapi`) may use `${headers.NAME}`
placeholders, as under `docker agent serve api`. Each one is filled with the
`NAME` header of the request that started the run, so an application can
relay a per-person credential, such as an access token issued for the MCP
server:

```yaml
toolsets:
  - type: mcp
    remote:
      url: https://tools.example.com/mcp
      transport_type: streamable
      headers:
        Authorization: Bearer ${headers.X-Forwarded-Access-Token}
```

```text
POST /ag-ui
Authorization: Bearer <serve token>
X-Forwarded-Access-Token: <person's token>
```

- Only the headers that placeholders name reach the toolsets, every operand
  of an expression such as `${headers["X-Primary"] || headers["X-Backup"]}`
  included. Agents imported from an OCI reference or a URL are inspected
  like the others. An expression that reads a header by a computed name
  (`${headers['X-' + 'Token']}`) makes every request header available to
  them.
- A toolset sends the value to the origin of its own URL only: a redirect to
  another origin, or from `https` to `http`, does not get it. An `openapi`
  toolset sends it to the origin of its specification URL only, whatever
  server the specification names, unless
  [`allowed_header_origins`](../../tools/openapi/index.md#forwarding-a-request-header-to-another-origin)
  lists that server's origin.
- When a toolset reads a request header, each run gets toolsets of its own,
  connected with the headers of its request and closed when the run ends. A
  shared toolset would keep the first caller's credential on its connection
  and in its tool list. Local MCP servers of the same agents then restart on
  every run too.
- The response cache (`cache.enabled`) of these agents is off: it keys on the
  question alone, so one caller's reply could be replayed to another. The
  server warns at startup.
- A run resumed after an [interrupt](#tool-approval-interrupts) keeps the
  toolsets, and headers, of the request that started it.
- With `--auth-token`, `Authorization` holds the server's own token: it is
  never forwarded, and the server warns at startup when a placeholder names
  it. Send the credential in another header.
- `--cors-origin` also allows the headers that placeholders name.
- Docker Agent relays the value as is: it does not check whom a token was
  issued for. The MCP server must validate the token's issuer and audience,
  as the MCP authorization spec requires, and refuse a token minted for
  another server.
- Header values are not logged: the request log records no headers, and the
  toolsets log header names only.

> [!WARNING]
> **Multi-user deployments.** `--auth-token` authenticates the calling
> application, not the person, and a thread is not bound to the credential
> that was forwarded when it started. Any caller the server accepts can add a
> turn to a thread whose `threadId` it knows, or resume its interrupted run,
> which goes on with the credential of the request that started it. The
> application must check that the person owns the thread before it sends a
> new turn or a resume.

## Tool safety

AG-UI threads default to the `restricted` tool safety policy. Precedence is the
`--safety` flag, then agent YAML, then runtime YAML. YAML may select `strict`,
`balanced`, or `restricted`; `--safety autonomous` is the only way to opt in to
autonomous tool execution.

By default nobody can approve a tool call over AG-UI: a call that would ask for
confirmation is denied, and the agent is told so. `--tool-approval` lets the
client approve it instead (see below). Likewise, an elicitation request from
an MCP server is declined unless `--elicitation` lets the client answer it
(see [Elicitation](#elicitation-interrupts)).

The policy applies to the tools the server runs. Calls to
[frontend tools](#frontend-tools) are the application's to run: they are not
asked for approval, but permission deny rules and `pre_tool_use` hooks apply
to them under every policy. They are decided before the other calls of their
batch, so a refusal streams before an approval of the batch pauses the run.

The [shared state](#shared-state) tools are marked read-only: they change only
the run's copy of the state, and touch no file, store or network. Every policy
but `strict` runs them without asking; `strict` asks, so they need
`--tool-approval` there. Permission deny rules and `pre_tool_use` hooks apply
to them as to any tool: a refused call changes nothing and gets an error
`TOOL_CALL_RESULT`.

## Tool approval (interrupts)

With `--tool-approval`, a tool call that would ask for confirmation pauses the
run, and the client approves or rejects it through an AG-UI interrupt. Calls
that the policy allows or denies outright are unchanged. `restricted` denies
instead of asking and `autonomous` never asks, so pair the flag with `strict`
or `balanced`; the server prints a warning at startup otherwise:

```bash
$ docker agent serve ag-ui ./agent.yaml --safety balanced --tool-approval
```

When a call needs approval, the run streams the call (`TOOL_CALL_START`,
`TOOL_CALL_ARGS` with the raw arguments, `TOOL_CALL_END`), gives it no result,
and ends with an interrupt:

```json
{
  "type": "RUN_FINISHED",
  "threadId": "thread-1",
  "runId": "run-1",
  "outcome": {
    "type": "interrupt",
    "interrupts": [{
      "id": "interrupt-9b6c…",
      "reason": "tool_call",
      "message": "Tool \"shell\" requires approval",
      "toolCallId": "call_123",
      "expiresAt": "2026-12-01T16:00:00Z",
      "metadata": {
        "ag-ui:tool-execution": "server",
        "toolName": "shell",
        "arguments": "{\"cmd\":\"ls -la\"}",
        "grant": "shell:cmd=ls*",
        "grantLabel": "allow ls* in this thread"
      },
      "responseSchema": {
        "type": "object",
        "required": ["decision"],
        "additionalProperties": false,
        "properties": {
          "decision": {"type": "string", "enum": ["approve", "approve-in-context", "reject"]},
          "reason": {"type": "string"},
          "grant": {"type": "string", "const": "shell:cmd=ls*"}
        }
      }
    }]
  }
}
```

`metadata.arguments` holds the arguments verbatim, also when they are not
valid JSON: some tools repair and run such arguments.
`"ag-ui:tool-execution": "server"` marks the tool as run by the server: the
client sends a decision, never a result of its own.

The client resolves the interrupt with a new run on the same `threadId`. It
must not send a new user message with it; resending the history is fine:

```json
{
  "threadId": "thread-1",
  "runId": "run-2",
  "messages": [...],
  "resume": [{
    "interruptId": "interrupt-9b6c…",
    "status": "resolved",
    "payload": {"decision": "approve"}
  }]
}
```

`decision` is one of:

- `approve`: run this call only; the next matching call asks again.
- `approve-in-context`: run it and allow later calls matching `grant` in this
  thread. The grant is stored with the thread's session, so it survives a
  restart. As in the TUI, a shell command grants its first word
  (`ls` → `shell:cmd=ls*`); other tools grant the tool name. Only offered when
  the interrupt has a `grant`: a shell call that cannot be scoped to one
  command (empty, or a glob, `:` or `\` in its first word) has none. `grant`
  in the payload is optional, must equal the interrupt's, and is refused when
  the interrupt has none. The grant is stored before the call runs: if that
  fails, the resume gets `500` and the interrupt stays pending for a retry.
- `reject`: skip it, with an optional `reason` passed to the model.

`status: "cancelled"` (without `payload`) rejects the call too.

The resumed run starts with `RUN_STARTED`, sends the `TOOL_CALL_RESULT` of the
paused call (no new `TOOL_CALL_START`), and continues. It may pause again on
another call.

Rules:

- A resume is validated before anything changes. It must address the pending
  interrupt of its thread and nothing else: an unknown `interruptId` (or one
  from another thread), a decision outside the schema, an unknown or mistyped
  payload field, or a new user message gets `400 Bad Request`. The run stays
  paused and a valid resume still works.
- A paused run holds its thread: a request without `resume` gets
  `409 Conflict` until the interrupt is resolved. Its background agents keep
  running; they are stopped once the run ends, expires or is canceled.
- Paused runs are held in memory. Once `expiresAt` has passed the run is
  canceled and its call answered as canceled: a resume that resolves the
  interrupt gets `400 Bad Request` (`expired`). As the AG-UI coverage rule
  requires, the client moves past it with a `cancelled` entry, alone or with a
  new user message. That run starts with a `TOOL_CALL_RESULT` for each call
  the paused run left without one (its real result if the call ran, canceled
  otherwise), then answers the message if there is one.
- At shutdown, paused runs are canceled. After a restart their interrupt can
  no longer be resolved (`409 Conflict`); a `cancelled` entry is accepted as
  above, but the server no longer knows the calls to answer, so a client that
  tracks pending tool calls must drop them itself. Delivery is best effort: a
  client that loses the `RUN_FINISHED` can still resolve the interrupt before
  it expires.
- Only calls of the thread itself can be approved. Sub-agents reached through
  `transfer_task` and background agents keep denying.

## Elicitation (interrupts)

An MCP server can ask the user for input while one of its tools runs
([MCP elicitation](https://modelcontextprotocol.io/specification/draft/client/elicitation)).
With `--elicitation`, the request pauses the run and the client answers it
through an AG-UI interrupt; without the flag it is declined, and the tool is
told so. The flag does not depend on the safety policy and can be combined
with `--tool-approval`:

```bash
$ docker agent serve ag-ui ./agent.yaml --elicitation
```

The run streams the tool call, gives it no result, and ends with an interrupt
whose `reason` is `input_required`. Its `responseSchema` is the answer the
client sends: an `action`, plus, for a form, the `content` the MCP server
asked for (its `requestedSchema`, closed to undeclared fields):

```json
{
  "type": "RUN_FINISHED",
  "threadId": "thread-1",
  "runId": "run-1",
  "outcome": {
    "type": "interrupt",
    "interrupts": [{
      "id": "interrupt-4f1a…",
      "reason": "input_required",
      "message": "Which repository should I use?",
      "expiresAt": "2026-12-01T16:00:00Z",
      "metadata": {"mode": "form"},
      "responseSchema": {
        "type": "object",
        "required": ["action"],
        "additionalProperties": false,
        "properties": {
          "action": {"type": "string", "enum": ["accept", "decline"]},
          "content": {
            "type": "object",
            "properties": {"repo": {"type": "string"}},
            "required": ["repo"],
            "additionalProperties": false
          }
        },
        "allOf": [
          {"if": {"properties": {"action": {"const": "decline"}}},
           "then": {"not": {"required": ["content"]}}},
          {"if": {"properties": {"action": {"const": "accept"}}},
           "then": {"required": ["content"]}}
        ]
      }
    }]
  }
}
```

The client resolves it like an approval, with a new run on the same
`threadId`:

```json
"resume": [{
  "interruptId": "interrupt-4f1a…",
  "status": "resolved",
  "payload": {"action": "accept", "content": {"repo": "docker/docker-agent"}}
}]
```

- `accept` with `content` answers the form. The content is validated against
  the form: a missing required field, a mistyped value or a field the form
  does not declare gets `400 Bad Request`. `accept` needs `content` when the
  form has required fields; otherwise it may omit it, for an empty form.
- `decline` refuses, without `content`.
- `status: "cancelled"` (without `payload`) cancels the request.

In URL mode (`metadata.mode` is `url`), the MCP server asks the user to open
`metadata.url`, for instance to grant consent in a browser. The client shows
the URL and answers `accept` once the user has opened it, or `decline`;
`content` is refused.

The resumed run starts with `RUN_STARTED`, sends the `TOOL_CALL_RESULT` of the
tool once it has used the answer, and continues.

Rules:

- The rules of [tool approval](#tool-approval-interrupts) apply: a resume is
  validated before anything changes, a paused run holds its thread, and an
  interrupt expires at `expiresAt`, is canceled at shutdown and is lost in a
  restart.
- A run pauses once on every request raised by the calls of its turn: two
  tools eliciting in parallel, or an elicitation and a call that needs
  approval, give one `RUN_FINISHED` with several interrupts, approval first.
  The resume must address each of them, each with the payload of its kind:
  a missing one gets `400 Bad Request`. A request raised later, as the runtime
  orders them, pauses the next run.
- Only requests of the thread itself raise an interrupt. Sub-agents reached
  through `transfer_task` and background agents are declined; a background
  agent's result tells the model that its tool asked for input and why it got
  none.
- A request whose tool stops waiting (canceled, or timed out by its MCP
  server) raises no interrupt if the run has not paused yet. Once the run is
  paused, it stays paused: its session does not call the model again until a
  resume (background agents go on).
  Resolving the request gets `400 Bad Request` (`can no longer be answered`): cancel
  it, and the resumed run sends the tool's own result. Nothing of that resume
  was applied. If the tool stops waiting while the resume is applied, after
  another of its answers was delivered, the run resumes anyway: the late answer
  is dropped, a `docker-agent.warning` event names its interrupt, and the tool
  sends its own result.
- Requests that would collect credentials are declined, as over ACP: a form
  whose message, title or field names ask for a password, token, API key or
  similar, a form that is not a flat object of primitive fields, the MCP OAuth
  flow, and a URL that is not an absolute `http`/`https` URL without user
  info.
- The interrupt carries no `toolCallId`: MCP does not say which call raised
  the request.

## Frontend tools

A client offers tools that run in the application, such as a date picker or a
confirmation dialog, in the `tools` field of `RunAgentInput`. The model calls
them like any other tool; the application runs the call and sends its result
in the next run.

- **Who gets them.** The tools of a run are offered to the agent the thread
  runs: the entry agent and the agents the session moves to through
  `handoffs`, `force_handoff` or `routing`. Sub-agents reached through
  `transfer_task` and background agents don't get them. A tool name that is
  already a tool of one of those agents (catalog tools included) is rejected
  with `400 Bad Request`.
- **Per run.** The thread does not store the tools: send them on every run that
  offers them.
- **The call.** The run streams `TOOL_CALL_START`, `TOOL_CALL_ARGS` and
  `TOOL_CALL_END`, but no `TOOL_CALL_RESULT`. `TOOL_CALL_ARGS` comes once the
  call is dispatched, with the arguments `tool_input_transform` and
  `pre_tool_use` hooks let through: the model's original arguments never
  reach the client. Calls to server tools in the
  same turn run as usual. The run then ends with `RUN_FINISHED` and
  `outcome: {"type": "success", "pendingToolCallIds": ["<toolCallId>", ...]}`,
  without calling the model again. A call that is never dispatched (the
  model hit its output token limit or refused, or a fallback replaced the
  answer) streams no arguments and gets a result like a server call: it is
  not pending, and its result comes back as history.
- **The result.** The next run sends the result as a `tool` message whose
  `toolCallId` is the call's, after the assistant message of the call (the
  reference client inserts it there, before the messages of later calls). Set `error` to report
  a failed call: the model sees the content followed by the error. The
  content may carry media parts, as a user message does (see
  [Attachments](#attachments)). The run
  needs no new user message, and the agent that made the call continues the
  turn, also after a handoff or a route: its routing invocation goes on, so
  `before_agent_run` does not fire again. A new user message starts at the
  entry agent, under a new invocation. Results the
  thread already holds, resent as history, are ignored. On a thread from an
  earlier version, which kept no `ag-ui.tool-calls` records, every result of
  the last turn is history: those versions had no frontend calls, and
  streamed results they never stored (a sub-agent's calls, retracted calls).
  A `toolCallId` the
  thread does not know, or a call that is no longer pending, is rejected with
  `400 Bad Request`.
- **No answer.** A run that sends a new user message without the result of a
  pending call gives that call the error result
  `the application did not answer this tool call`, streamed as its
  `TOOL_CALL_RESULT` at the start of the run, and logs a warning with the
  thread and call IDs. The model is never called with a call left without a
  result. If storing the results fails, the request gets `500` and its
  identical retry completes it: a result an earlier attempt stored is
  streamed when the request does not carry it.
- **Restart.** The thread stores the `toolCallId` of each call it streamed
  (session attribute `ag-ui.tool-calls`): a pending call can be answered after
  a server restart.
- **Turn end.** A turn that stops for frontend calls reports the
  `client_tool_calls` reason to [`turn_end` hooks](../../configuration/hooks/index.md).

### Safety

The server does not run a frontend call, so it never asks for approval and
the [tool safety](#tool-safety) policy, which weighs what the server runs,
neither denies it nor skips its hooks: running it is the application's
decision. An `ask:` permission rule, a `pre_tool_use` hook that answers `ask`
and `permission_request` hooks don't prompt for it either. Under every policy,
a permission deny rule still refuses it, and so do `pre_tool_use` hooks unless
an `allow:` or `ask:` rule matched it (such a match skips them, as for any
tool). A refused call gets an error `TOOL_CALL_RESULT` in the stream
and is not pending.

### With tool approval

When a turn has a frontend call and a call that needs approval, the run
pauses on the interrupt (`outcome: {"type": "interrupt"}`, without
`pendingToolCallIds`). The frontend call has ended in that run: send its
result with the `resume`. A resume without it gives the call the error result
above. An invalid result leaves the run paused, so a valid resume still
works. The same holds for an [elicitation](#elicitation-interrupts) in the
turn. A refused frontend call got its error result before the pause: it is
not pending, and a result sent for it is ignored.

If the interrupt expired and the client cancels it, the frontend call stays
the client's to answer, unless the cancelling request carries its result: the
run lists it in `pendingToolCallIds`. A cancelling request that is rejected
leaves the interrupt as it was, so its corrected retry still reports the
calls the interrupt left without a result.

## Shared state

With `--shared-state`, the application and the agent share a JSON value, such
as a plan, a form or a document being built: the application sends it in the
`state` of `RunAgentInput`, the agent reads it and changes it, and the server
streams each change.

```bash
$ docker agent serve ag-ui ./agent.yaml --shared-state
```

- **What the agent sees.** Every model call of the thread's agents gets the
  current state as a system message after its instructions, introduced as
  application data, not instructions. The message is built for the call: it
  is not stored in the session, and a compaction of the thread does not get
  it. Its value is the one the run holds at that
  call, so the call after a change sees the new value.
- **How the agent changes it.** Two built-in tools are offered:
  - `set_shared_state` with `{"state": <any JSON value>}` replaces the state
    (`null` means `{}`);
  - `update_shared_state` with `{"patch": [<RFC 6902 operations>]}` patches it.
    The operations apply in order, all or none, with strict RFC 6902
    semantics: no negative array index or leading zero, no `remove` of a
    missing path, no implicit parent on `add`, and a `test` compares numbers as
    JavaScript does. Tokens `@ag-ui/client` refuses (`__proto__`,
    `constructor/prototype`) are refused, and so is a `move` into its own
    child or a `remove` of the whole state.
- **What the client gets.** A change streams before the `TOOL_CALL_RESULT` of
  the call that made it, and after the changes applied before it:
  `set_shared_state` as a `STATE_SNAPSHOT`, `update_shared_state` as a
  `STATE_DELTA` that holds exactly the operations applied, in order:

  ```json
  {"type": "STATE_DELTA", "delta": [{"op": "add", "path": "/plan/steps/-", "value": {"title": "Draft", "done": false}}]}
  ```

  A patch with an operation the AG-UI Go SDK cannot carry (a `null` `value`,
  the root pointer `""`) streams as a `STATE_SNAPSHOT` of the result instead.
  So does the first change of a run, or of a resume, whose input `state` is
  absent or `null`: the server reads it as `{}`, but `@ag-ui/client` keeps
  the `null` of `setState(null)`, which no delta patches.
  Numbers and key order are kept as they came: the state is held as raw JSON.
- **One state call per turn.** The calls of one turn run in parallel, so
  their order is not the one the model wrote. When a turn has several calls
  to the state tools, none of them changes the state: each gets a tool error
  that asks the model for a single call, with every operation in one patch.
- **A patch that does not apply** (missing path, failed `test`, index out of
  range) is a tool error with the reason, for the model to fix. The reason
  names the operation, never a value or a token of its path. The state is
  unchanged and nothing streams. Malformed arguments (unknown `op`, missing
  `value` or `from`, invalid JSON pointer, a `null` operation, more than 256
  operations) are tool errors too: the model sent them, not the client.
- **Bounds.** The state is at most 256 KiB once encoded, in the input and
  after every change: a change that would grow it past that is refused, and
  an input past it gets `400 Bad Request`. A patch is checked at every
  operation, before it copies or inserts a value: one that passes the bound
  midway is refused even if later operations would shrink the state again. Without `--shared-state` the
  bound does not apply: the state is ignored whatever its size.
- **Baseline.** The server keeps no state between runs: the input is the
  only baseline, as the AG-UI specification says. `@ag-ui/client` sends its
  `agent.state` on every run, so the next run starts from what the previous
  one streamed, or from what the application set with `setState`. A client
  that does not track state (the Go SDK client, `curl`) starts every run from
  `{}`. A server restart loses nothing.
- **Interrupts.** A run paused on an [interrupt](#tool-approval-interrupts)
  keeps its state. The `state` of the resume replaces it, since the
  application may have changed it meanwhile, after the same validation as a
  new run. As for a new run, a resume without `state` starts from `{}`: a
  client that resumes must send the state back. A change the client has not
  seen, made by a call while the run was paused or lost with the connection
  as the run paused, applies again on top of that state before it streams.
  One that no longer applies is dropped: the resumed run starts with a
  `docker-agent.warning`, and the state message tells the model which calls
  lost their change, until the model changes the state again or the run
  pauses again.
- **Who gets it.** The entry agent and the agents the session moves to
  through `handoffs`, `force_handoff` or `routing`, as for
  [frontend tools](#frontend-tools). Sub-agents reached through
  `transfer_task` and background agents neither see the state nor get the
  tools.
- **Names.** With `--shared-state`, a frontend tool named `set_shared_state`
  or `update_shared_state` is rejected with `400 Bad Request`. An agent tool
  with one of these names is a configuration error: every run is refused with
  `500` and an error naming the agent and the tool, before anything changes.
  The check covers the toolsets started when the request arrives, as for
  frontend tools. When a toolset's catalog cannot be listed, a request
  without frontend tools goes on without the check, as the runtime goes on
  without that toolset.
- **Hooks.** The state is application data, not what the user writes:
  `user_prompt_submit` hooks don't receive it. The state message is added
  after the `before_llm_call` hooks have run. Calls to the state tools go
  through `pre_tool_use`, `post_tool_use` and the other tool hooks, with their
  arguments.
- **Logs.** State and patch values are never logged. A refused patch logs the
  index and `op` of the operation that failed, at debug level. The request
  dumps of the model providers (`--debug`) replace the state message's value
  and the arguments of the state tools' calls with `[redacted]`.
- **Security.** State events are writes into the application's state: the
  application must validate what it reads from it, as the AG-UI specification
  requires. The agent's instructions should describe the shape of the state,
  and not ask the agent to put secrets in it: the client sees every value.

## Context

The entries of `RunAgentInput.context` are application data the client
gives the agent, such as the page the user is on or their locale:

```json
"context": [
  {"description": "The user's locale and time zone", "value": "fr-FR, Europe/Paris"},
  {"description": "The page open in the application", "value": "/orders/1234"}
]
```

With `@ag-ui/client`, pass them to `agent.runAgent({ context: [...] })`.

- The server shows them to the thread's agent on every model call of the run,
  as a system message after its instructions: the entries as JSON, introduced
  as application data, not instructions. It is always on: AG-UI asks every
  server to make the context available to the model.
- The message is not stored in the session, and a compaction of the thread
  does not get it either, so the stored summary cannot keep it. Each run shows
  the context of its own input: a run without `context` shows none, and a
  [resume](#tool-approval-interrupts) shows the context it carries, not the
  paused run's.
- A model call that shows a context leaves out what would keep it for later
  calls. With Anthropic
  [`cache_preserving_updates`](../../providers/anthropic/index.md#cache-preserving-updates),
  which stores the request prefix and its updates with the answer and
  replays them, the call is sent as a plain request and stores nothing. With
  OpenAI `transport: websocket`, which chains each response to the previous
  one on the connection, the call goes over SSE.
- A run that carries a context goes around the agent's
  [response cache](../../configuration/agents/index.md#response-cache): the cache keys on
  the question alone, and would replay in another thread an answer drawn
  from this context. Such a run neither reads the cache nor stores its
  answer, also after a resume without context.
- Sub-agents and background agents don't get it.
- An agent that runs on an external [harness](../harnesses/index.md) doesn't get it
  either: a harness keeps its own conversation and resumes it on later runs,
  so a context sent to it would stay there. Each harness turn of such a run
  sends a `docker-agent.warning` saying the context was not sent.
- `user_prompt_submit` hooks don't see it: it is application data, not what
  the user writes.
- The context is never logged, and stays out of the provider request dumps
  of `--debug`, like attachments and the shared state.

A client controls the context as it controls its messages: an entry reaches
the model, which reads it as data from the application.

## Attachments

User messages, and the results of [frontend tools](#frontend-tools), may carry
media as AG-UI 1.0 content parts: `image`, `audio`, `video` and `document`,
next to `text` parts. Each media part has a `source`:

| `source.type` | What the server does                                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| `data`        | Decodes `value`, standard base64 of at most 20 MiB. `mimeType` is required.                          |
| `url`         | Decodes a `data:` URI (base64 or percent-encoded, RFC 2397) under the same bound. Any other URL is never fetched: the part is skipped. |
| `file`        | Never resolved, fetched or logged: the part is skipped.                                             |

```json
{
  "id": "msg-1",
  "role": "user",
  "content": [
    {"type": "text", "text": "What is in this picture?"},
    {"type": "image", "source": {"type": "data", "value": "iVBORw0KGgo...", "mimeType": "image/png"}}
  ]
}
```

With `@ag-ui/client`, pass the same parts as the `content` of
`agent.addMessage`. `examples/ag-ui/replay/attachments.mjs` is a complete
example.

The model gets the parts in order, as documents of the prompt:

- **Images** must be decodable, with a MIME type of the `image/` family other
  than a text one such as `image/svg+xml`, and at most 16 million pixels. Large images are resized and transcoded, and the
  model is told the new dimensions.
- **Audio** needs a MIME type of the `audio/` family. A note tells the model
  that the audio is not a transcript, since some providers drop it. A
  `document` part with an `audio/` MIME type is handled the same way.
- **Video** needs a MIME type of the `video/` family.
- **Documents** of a text type (`text/*`, JSON, XML) must be UTF-8, at most
  5 MiB, and reach the model as text. Other types, such as PDF, are sent as
  binary.

A model that does not accept a media kind (see the `capabilities` of the
[model configuration](../../configuration/models/index.md#attachment-capability-overrides)) does not get those
parts; the run goes on with the rest. A message without any text gets the
marker `[Attachment: <type> <index>]` for each part it uses, so it is never
empty once its parts are dropped. When several new user messages are merged
into one prompt, `<index>` counts the parts of the whole prompt, so two
messages never share a marker.

**A part the server cannot use does not fail the run**, as AG-UI requires: a
URL or `file` source, a `data` source or `data:` URI that is not valid or
decodes to more than 20 MiB, an image that cannot be decoded or is too large,
text that is not UTF-8, a MIME type that does not match the part type. The model
gets the placeholder `[Attachment: <type> <index> (content unavailable)]`
instead, and the run starts with a `docker-agent.warning` custom event that
names the message and part (`messages[0].content[2]: image part skipped: URL
sources are not fetched`), never its source.

A part of a `type` AG-UI 1.0 does not define is skipped the same way, as the
spec requires of a reader: so is the `binary` part of earlier AG-UI versions,
retired in 1.0. Its fields are not read. The model gets
`[Attachment: unknown <index> (content unavailable)]`, and the warning names
the type (`messages[0].content[1]: unknown part skipped: type "sticker" is
unknown`).

Rejected with `400 Bad Request`, before anything is stored:

- a part that is not an object, or whose `type` is not a string;
- a media part without a `source` object, with a `source.type` other than
  `data`, `url` or `file`, or without a string `source.value`;
- a `mimeType` that is not a string or not a MIME type, or a `data` source
  without one (a `null` `mimeType` counts as absent);
- more than 32 media parts with a `data` source or a `data:` URI in what the
  request adds to the thread: its new user messages, and its results for the
  thread's pending frontend calls. Messages and results the thread already
  holds, resent as history, are not counted.

The `id` and `metadata` of a part, and fields the server does not know, are
ignored.

`user_prompt_submit` hooks get the text of the prompt: the text parts, the
content of text documents (`text/*`, JSON, XML), the placeholders of skipped
parts, the markers of media-only messages and the notes added for the model.
They don't see the bytes of binary attachments. The results of frontend
tools are not prompts: the hooks don't see them.

The whole request is bounded by `--max-request-size` (32 MiB by default),
history included. AG-UI clients resend the whole conversation with every run,
so a conversation with large attachments soon reaches the limit, and every
later request gets `413`. The server never reads a message the thread already
holds: once a run with a message has finished, replace the media parts of that
message with a short text part, such as `[Attachment: image]`, in the history
the client keeps. `examples/ag-ui/index.html` does so. Keep them until then:
a message the thread does not hold yet is read in full, and a retry of a
refused request must carry them again.

## Current limitations

- **Interrupts don't survive a restart.** Paused runs are held in memory.
- **One approval per run.** Parallel calls that need approval are asked one
  run at a time, not as several interrupts in one `RUN_FINISHED`. A run
  resumed on one of them reports the results of the calls of its turn that
  are running before it pauses on the next, waiting at most 5 seconds for
  them; a result that comes later is reported by the next run. An approval a
  running tool asks for (a command embedded in a skill) is not held.
- **No messages snapshot.** No `MESSAGES_SNAPSHOT` is sent before an
  interrupt; the client keeps the history it streamed.
- **Frontend tools are for the thread's agent.** Sub-agents and background
  agents don't get them, and a call is answered by the next run only.
- **Tool call records grow with the thread.** The thread keeps the wire ID of
  every call it streamed, so that IDs stay unique; they are never pruned.
- **Shared state is for the thread's agent.** Sub-agents and background
  agents neither see the state nor change it. The state has no schema: the
  agent's instructions describe its shape. State is not streamed from tool
  arguments as the model writes them (predictive state updates).
- **A state or context change resets the prompt cache.** The state and
  context messages come before the conversation, so the model call after a
  change reads the history, the state (up to 256 KiB) and the context (up to
  64 KiB), uncached. An unchanged state or context keeps the cache.
  Anthropic models with
  [`cache_preserving_updates`](../../providers/anthropic/index.md#cache-preserving-updates)
  get the state message after the conversation and keep the cache, but only
  on runs without a context: a model call that shows a context does not use
  cache-preserving updates (see [Context](#context)).
- **`messages` is not the complete history.** The server keeps its session
  as the source of truth and reads only the end of `messages` (see
  [Threads and sessions](#threads-and-sessions)), where AG-UI 1.0 has a
  producer treat `messages` as the complete history.
- **No cancelled outcome.** A run is never stopped on purpose while its
  stream is open: a canceled run ends with `RUN_ERROR`, code `canceled`.
- **Dropped modalities are not reported.** A media part the model does not
  support is dropped with a debug log line, without a `docker-agent.warning`.
- **Inline attachments only.** URL (other than `data:`) and `file` sources are
  never fetched: their parts are skipped.
- **One entry agent per server.** Use `--agent` to choose it; sub-agents are
  reached through delegation.

> [!TIP]
> **See also**
>
> For OpenAI-compatible clients, see [Chat Server](../chat-server/index.md). For agent-to-agent communication, see [A2A](../a2a/index.md). For full control over sessions and runtime events, see [API Server](../api-server/index.md).
