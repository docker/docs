---
title: Save and resume an agent's work
linkTitle: Save agent state
description: Reopen a persisted agent session or capture a Cloud sandbox for restoration.
keywords: Docker Sandboxes, agent sessions, state, snapshots, persistence
weight: 50
---

Save the sandbox ID, the agent's session ID, and the location of any files the agent needs. The session ID is meaningful to the agent in that sandbox. The session's files must still be available when you resume it.

| Goal | Use |
| --- | --- |
| Continue a session in the same local or Cloud sandbox | Keep the sandbox and use the kit's resume command for an agent that persists sessions. |
| Restore a Cloud sandbox into a new sandbox | Capture a disk snapshot for persisted files, or use a disk-and-memory snapshot when you need memory state and can end the source sandbox. |
| Carry a checkpoint or workspace files to a different sandbox | Write those files to a [managed volume](reuse-a-volume.md) where supported. |

## Resume an agent session in the same sandbox

Ask the agent to finish writing any changes and keep the sandbox. Open it again with its ID, [start it if it is stopped](../guides/lifecycle.md#stop-restart-or-delete), and resume a session that the kit lists. This example uses Go and a kit that declares non-interactive session list and resume commands. Use the [local or Cloud client](../connect.md) for the sandbox you kept.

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

If your kit only exposes interactive resume, use its interactive session command and [attach a terminal](../guides/processes.md#attach-to-a-terminal). For raw HTTP, the resume command is kit-specific. Use the kit's documented command and saved session ID when [starting a process](../guides/processes.md#start-a-job-and-collect-its-output).

## Restore saved state into a new Cloud sandbox

Snapshot management uses the Cloud HTTP API. Configure [Cloud curl](../connect.md#cloud) and set `SANDBOX_ID` to the source sandbox. Have the agent finish saving its session files and working tree before capturing disk state. For a disk snapshot, use a sandbox that was started from a publicly readable image. Use a unique `SNAPSHOT_NAME`.

```bash
jq -n --arg name "$SNAPSHOT_NAME" '{display_name:$name,capture_mode:"disk"}' |
  curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' \
    --data-binary @- "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/snapshots"
```

Save the returned snapshot `id` as `SNAPSHOT_ID`. If the response is `202`, [wait for its operation](../guides/operations.md#wait-for-a-mutation). Then restore it:

```bash
curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{}' "https://public-api.docker.com/v0/snapshots/$SNAPSHOT_ID/restore"
```

Save the new sandbox ID and wait for it to be ready. Check that the expected session or checkpoint files are present before retiring the source. Use the restored sandbox ID with the SDK to inspect the files from a command or resume the agent session. Check any credentials the restored workload needs before resuming.

A disk snapshot captures persisted files. See [Snapshots and images](../guides/snapshots-images.md) for capture eligibility and the effect of capturing memory. Delete the restored sandbox and snapshot when you no longer need them.

[Create snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/) · [Restore snapshot](/reference/api/sandboxes/latest/operations/restoreSnapshot/) · [Delete snapshot](/reference/api/sandboxes/latest/operations/deleteSnapshot/)
