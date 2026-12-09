---
title: Persistent volumes
linkTitle: Volumes
description: Create a managed volume and attach it to the path a kit declares.
keywords: Docker Sandboxes, volumes, persistent storage, Go SDK
weight: 50
aliases:
  - /ai/sandboxes-api/guides/volumes/
---

A managed volume keeps files independently of a sandbox. Use one for data that another sandbox needs later, such as a build cache. For a one-time transfer between your application and a sandbox, use [file-content operations](/reference/api/sandboxes/latest/operations/getSandboxFileContent/). To capture a sandbox's state for later restore, see [snapshot operation](/reference/api/sandboxes/latest/operations/createSnapshot/).

## Create a volume and mount it with a kit

Choose a volume name that's unique in your account. This example uses the shell
kit with the Vibe mixin, which declares a volume at `/home/agent/.vibe`.
[Resolve a kit composition](environments.md#preview-a-composition) to discover
its declared paths.

Check that your target serves managed-volume creation and attachment. Cloud attaches one managed volume per sandbox, and one sandbox can hold a particular volume at a time. Stop using the first sandbox and release its attachment before reusing the volume. Deleting a sandbox retains the managed volume.

```go
volume, err := client.Volumes.Create(ctx, "vibe-state")
if err != nil {
    return err
}
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithKit("sbx/shell"),
    sandbox.WithKit("sbx/vibe-mixin"),
    sandbox.WithVolume("/home/agent/.vibe", volume.ID()),
)
if err != nil {
    return err
}
fmt.Println(box.ID(), volume.ID())
```

## Reuse or remove the volume

Read and write files at the mount path from inside the sandbox. Attach the same volume ID to a later sandbox to retrieve them. A volume held by another sandbox can return a conflict on attach, rename, or delete. For cleanup, delete the sandbox first, wait for deletion, and then delete the volume by ID when you no longer need its data. In Go, use `client.Volumes.Get`, `List`, and `Delete` to find and remove volumes. Use `Volume.Update` to rename a detached volume.

Try the [complete volume reuse workflow](../workflows/reuse-a-volume.md) to verify a checkpoint survives replacement of the sandbox.
