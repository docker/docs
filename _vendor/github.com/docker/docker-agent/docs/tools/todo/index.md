---
title: "Todo Tool"
description: "Task list management for complex multi-step workflows."
keywords: docker agent, ai agents, tools, toolsets, todo tool
linkTitle: "Todo"
weight: 170
canonical: https://docs.docker.com/ai/docker-agent/tools/todo/
---

## Overview

The todo tool provides task list management. Agents can create, update, list, and track progress on tasks with status tracking (pending, in-progress, completed).

## Available Tools

| Tool           | Description                              |
| -------------- | ---------------------------------------- |
| `create_todo`  | Create a new task                        |
| `create_todos` | Create multiple tasks at once            |
| `update_todos` | Update status of one or more tasks       |
| `list_todos`   | List all current tasks with their status |

### Task Statuses

| Status        | Description                  |
| ------------- | ---------------------------- |
| `pending`     | Task has not been started    |
| `in-progress` | Task is currently being done |
| `completed`   | Task is finished             |

## Configuration

```yaml
toolsets:
  - type: todo
```

### Options

| Property | Type    | Default | Description                                                             |
| -------- | ------- | ------- | ----------------------------------------------------------------------- |
| `shared` | boolean | `false` | When `true`, todos are shared across all agents in a multi-agent config |

### Shared Todos

In multi-agent setups, enable shared todos so all agents can see and update the same task list:

```yaml
toolsets:
  - type: todo
    shared: true
```

## Scope and Lifetime

A todo list belongs to one conversation, calling agent and todo toolset. The
session store keeps it: the built-in SQLite store across reloads and restarts,
so a resumed session (`--session`) finds the list its agent left, and the
in-memory store for its lifetime. A sub-agent starts a new list for each task
delegated to it. Reopening a session also shows its last list again, in the TUI's
TO-DO panel and as the session's plan for ACP clients. A todo tool run from a
command (`!list_todos()`, `${list_todos()}`) reads and writes the list of the
conversation the command is typed in, as the agent does.

A list the store has never written starts from the newest list the
conversation's history shows for that agent, so a branch, a fork, an imported
conversation or one recorded before lists were stored keeps the IDs its history
refers to. This needs a single todo toolset on the agent, shared ones included,
since a recorded result does not say which toolset it came from: with several,
each list starts empty, and the lists follow the toolsets' configuration order.

A todo tool run through [code mode](../../features/code-mode/index.md)
(`code_mode_tools`) or from a command records no todo result in the history.
The store keeps its changes, so a resumed session has them, but a branch or a
fork starts without them and may hand out an ID the conversation already used.
A reopened session's TO-DO panel and ACP plan, which come from the history,
miss them too.

Deleting a session deletes its lists and those of its sub-sessions. A store
failure is a tool error, never a silent switch to another list.

A shared list (`shared: true`) stays in memory: every conversation of the
process sees it, and it does not survive a restart. A host whose session store
cannot keep lists keeps each toolset's list in memory as well, and so does the
small browser build, where each session builds its own toolsets.
