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

Choose a unique `VOLUME_NAME` in your account. Set `KIT_REF` to a workload or kit composition that declares an optional volume at `VOLUME_PATH`. [Resolve the kit](environments.md#preview-a-composition) before choosing the path.

Check that your target serves managed-volume creation and attachment. Cloud attaches one managed volume per sandbox, and one sandbox can hold a particular volume at a time. Stop using the first sandbox and release its attachment before reusing the volume. Deleting a sandbox retains the managed volume.

```go
volume, err := client.Volumes.Create(ctx, os.Getenv("VOLUME_NAME"))
if err != nil {
    return err
}
created, err := client.Sandboxes.Create(ctx,
    sandbox.WithKit(os.Getenv("KIT_REF")),
    sandbox.WithVolume(os.Getenv("VOLUME_PATH"), volume.ID()),
)
if err != nil {
    return err
}
fmt.Println(created.ID(), volume.ID())
```

## Reuse or remove the volume

Read and write files at the mount path from inside the sandbox. Attach the same volume ID to a later sandbox to retrieve them. A volume held by another sandbox can return a conflict on attach, rename, or delete. For cleanup, delete the sandbox first, wait for deletion, and then delete the volume by ID when you no longer need its data. In Go, use `client.Volumes.Get`, `List`, and `Delete` to find and remove volumes. Use `Volume.Update` to rename a detached volume.

Try the [complete volume reuse workflow](../workflows/reuse-a-volume.md) to verify a checkpoint survives replacement of the sandbox.
