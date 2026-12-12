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
> This release covers a streaming chat, [frontend tools](#frontend-tools) and,
> through interrupts, tool approval (`--tool-approval`) and MCP elicitation
> (`--elicitation`). Shared state and attachments are not implemented yet. See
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
      "messages": [{"id": "msg-1", "role": "user", "content": "Hello"}],
      "tools": [], "context": [], "state": {}, "forwardedProps": {}
    }'
```

Each event is one SSE frame. Its `data` line is the AG-UI event as JSON:

```text
id: RUN_STARTED_1764345600000
data: {"type":"RUN_STARTED","timestamp":1764345600000,"threadId":"thread-1","runId":"run-1"}

id: TEXT_MESSAGE_START_1764345600120
data: {"type":"TEXT_MESSAGE_START","timestamp":1764345600120,"messageId":"56738741-aa2b-4dba-a1be-7f0e005043ce","role":"assistant"}

id: TEXT_MESSAGE_CONTENT_1764345600121
data: {"type":"TEXT_MESSAGE_CONTENT","timestamp":1764345600121,"messageId":"56738741-aa2b-4dba-a1be-7f0e005043ce","delta":"Hello!"}

id: TEXT_MESSAGE_END_1764345600300
data: {"type":"TEXT_MESSAGE_END","timestamp":1764345600300,"messageId":"56738741-aa2b-4dba-a1be-7f0e005043ce"}

id: RUN_FINISHED_1764345600301
data: {"type":"RUN_FINISHED","timestamp":1764345600301,"threadId":"thread-1","runId":"run-1"}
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
  including system and assistant messages.
- A user message is identified by its `id`. Among the user messages that end
  `messages`, those up to the last one the thread already holds are history;
  the ones after it are new.
- The new user messages make the prompt of the run. Several of them are joined
  into one prompt, separated by a blank line, so `user_prompt_submit` hooks
  check all the text before any of it reaches the model.
  The thread remembers the `id` of each of them (session attribute
  `ag-ui.batches`), so any of them resent later is history.
- A prompt a hook blocked stays in the thread but never reaches the model:
  later runs leave it out of the history they send.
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

## Input validation

The request is validated before anything is stored or run. An invalid request
gets `400 Bad Request` with a JSON body, `{"error": "<reason>"}`, and changes
nothing: the same `threadId` still accepts a valid request.

| Field            | Rule                                                                      |
| ---------------- | ------------------------------------------------------------------------- |
| `threadId`       | Required, at most 256 bytes. Starts with a letter or digit and contains only letters, digits, `.`, `_` and `-` (a UUID qualifies). |
| `runId`          | Required, at most 256 bytes.                                               |
| `messages`       | Every message needs an `id` of at most 256 bytes and a known `role`. The history must end with at least one user message, or with tool results in the last turn. Trailing user messages need distinct `id`s and non-empty text content (a string, or a list of `text` parts). Tool results of the last turn (since the user messages that started it) need a `toolCallId` (distinct, at most 256 bytes) and text content; `error`, when set, must be a string. The `toolCallId` must name a call of the thread. The content of earlier messages is not read. |
| `tools`          | At most 128 tools, 256 KiB in all. Each tool is an object with a `name` of 1 to 64 letters, digits, `_` or `-`, distinct, not `__structured_output__` and not the name of a tool of an agent the thread's session can reach (the entry agent, its `handoffs`, `force_handoff` and `routing` targets, transitively), catalog tools included; a `description` of at most 8 KiB; and `parameters`, absent, empty (no parameters, as when absent) or a valid JSON schema with `"type": "object"` whose `$ref`s stay in the document. See [Frontend tools](#frontend-tools). |
| `state`          | Must be empty (`null`, `{}`): shared state is not supported.               |
| `resume`         | Only with `--tool-approval` or `--elicitation`, to resolve interrupts: see [Tool approval](#tool-approval-interrupts) and [Elicitation](#elicitation-interrupts). Each entry needs an `interruptId` (distinct, at most 256 bytes) and a `status` of `resolved`, with a `payload` matching the interrupt's `responseSchema`, or `cancelled`, without a `payload`. |
| `context`, `forwardedProps` | Accepted and ignored.                                           |

`state` is rejected rather than silently ignored, so a client finds out
immediately that a feature it relies on is missing. So is `resume`
when the server runs with neither `--tool-approval` nor `--elicitation`. A request with `resume` does
not need to end with a user message.

Other responses:

| Status | When                                                                              |
| ------ | --------------------------------------------------------------------------------- |
| `401`  | `--auth-token` is set and the bearer token is missing or wrong.                    |
| `403`  | No `--auth-token`, loopback listener, and the `Host` header is not a loopback name. |
| `409`  | The thread has a run in progress or paused on an interrupt, its session ID is taken by another kind of session, or a `resume` resolves an interrupt that is no longer pending (already resolved, or lost in a restart). |
| `413`  | The request body is larger than 8 MiB.                                             |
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
origins may send the `Authorization`, `Content-Type` and `Accept` headers.
Preflight requests are answered without credentials. On a loopback listener
without `--auth-token`, any page served from an allowed origin can start runs.

```bash
$ docker agent serve ag-ui ./agent.yaml --auth-token "$AG_UI_TOKEN" \
    --cors-origin http://localhost:3000
```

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
  a failed call: the model sees the content followed by the error. The run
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
- **No shared state.** `STATE_SNAPSHOT` and `STATE_DELTA` are never sent, and a
  non-empty `state` is rejected.
- **Text only.** Images and other attachments in user messages are rejected.
- **One entry agent per server.** Use `--agent` to choose it; sub-agents are
  reached through delegation.

> [!TIP]
> **See also**
>
> For OpenAI-compatible clients, see [Chat Server](../chat-server/index.md). For agent-to-agent communication, see [A2A](../a2a/index.md). For full control over sessions and runtime events, see [API Server](../api-server/index.md).
