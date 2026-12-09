---
title: Save and resume an agent's work
linkTitle: Save agent state
description: Reopen a persisted agent session from a Go application.
keywords: Docker Sandboxes, agent sessions, state, snapshots, persistence
weight: 50
aliases:
  - /ai/sandboxes-api/workflows/save-agent-state/
---

Save the sandbox ID, the agent's session ID, and the location of any files the agent needs. The session ID is meaningful to the agent in that sandbox. The session's files must still be available when you resume it.

| Goal | Use |
| --- | --- |
| Continue a session in the same local or Cloud sandbox | Keep the sandbox and use the kit's resume command for an agent that persists sessions. |
| Carry a checkpoint or workspace files to a different sandbox | Write those files to a [managed volume](reuse-a-volume.md) where supported. |

## Resume an agent session in the same sandbox

Ask the agent to finish writing any changes and keep the sandbox. Open it again with its ID, [start it if it is stopped](../guides/lifecycle.md#stop-restart-or-delete), and resume a session that the kit lists. This example uses Go and a kit that declares non-interactive session list and resume commands. Use the [local or Cloud client](../../connect.md) for the sandbox you kept.

```go
box, err := client.Sandboxes.Get(ctx, id)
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

Set `AGENT_SESSION_ID` to the session you want to continue. Give the run a deadline appropriate for the agent's work:

```go
cmd := commands.Session.Resume(os.Getenv("AGENT_SESSION_ID"))
cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
return cmd.Run(ctx)
```

If your kit only exposes interactive resume, use its interactive session command and [attach a terminal](../guides/processes.md#attach-to-a-terminal).

To restore state into a new Cloud sandbox, see [Create snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/) and [Restore snapshot](/reference/api/sandboxes/latest/operations/restoreSnapshot/) in the HTTP reference.
