---
title: Save and resume an agent's work
linkTitle: Save agent state
description: Reopen a persisted agent session from a Go application.
keywords: Docker Sandboxes, agent sessions, state, snapshots, persistence
weight: 50
aliases:
  - /ai/sandboxes-api/workflows/save-agent-state/
---

To pick up an agent session later, keep the sandbox and save the sandbox ID
and the agent's session ID. Keep any files the agent needs at paths it can
access when it resumes.

| Goal | Use |
| --- | --- |
| Continue a session in the same local or Cloud sandbox | Keep the sandbox and use the kit's resume command for an agent that persists sessions. |
| Carry a checkpoint or workspace files to a different sandbox | Write those files to a [managed volume](reuse-a-volume.md) where supported. |

## Resume an agent session in the same sandbox

Let the agent finish saving its work before leaving the sandbox. When you
return, use the same [local or Cloud connection](../../connect.md) to reopen
it by ID. If the sandbox is stopped, [start it](../guides/lifecycle.md#stop-restart-or-delete)
before listing sessions. The example uses a kit with non-interactive
commands for listing and resuming sessions.

```go
box, err := sandbox.GetSandbox(ctx, id)
if err != nil {
    return err
}
commands, err := box.KitCommands(ctx)
if err != nil {
    return err
}
sessions, err := commands.Session.List(ctx)
if err != nil {
    return err
}
fmt.Println(sessions)
```

Set `sessionID` to an ID from the list. Give the run a deadline that fits the
task, then start the resume command.

```go
cmd := commands.Session.Resume(sessionID)
cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
return cmd.Run(ctx)
```

If the kit only supports interactive resume, run its interactive session
command and [attach a terminal](../guides/processes.md#attach-to-a-terminal).

To restore state into a new Cloud sandbox, see
[Create snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/)
and [Restore snapshot](/reference/api/sandboxes/latest/operations/restoreSnapshot/).
