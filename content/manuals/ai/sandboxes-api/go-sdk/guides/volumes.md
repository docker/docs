---
title: Persistent volumes
linkTitle: Volumes
description: Create a managed volume and attach it to the path a kit declares.
keywords: Docker Sandboxes, volumes, persistent storage, Go SDK
weight: 50
aliases:
  - /ai/sandboxes-api/guides/volumes/
---

A managed volume keeps files after you delete a sandbox. Use one for data
another sandbox needs, such as a build cache or a checkpoint. To move a file
between your application and a sandbox, use the
[file-content API](/reference/api/sandboxes/latest/operations/getSandboxFileContent/).
To capture a sandbox for later restore, see
[Create snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/).

## Create a volume and mount it with a kit

Check that your deployment supports creating and attaching managed volumes.
Choose a volume name that's unique in your account and a path the kit declares.
This example combines the shell kit with the Vibe mixin, which declares a volume
at `/home/agent/.vibe`. You can
[resolve the kits](environments.md#preview-a-composition) to check the path.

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

In Cloud, each sandbox can attach one managed volume. Only one sandbox can
hold a volume at a time, so release the first attachment before reusing it.

## Reuse or remove the volume

Read and write files at the mount path inside the sandbox. To retrieve those
files in a later sandbox, attach the same volume by ID. An existing attachment
can cause an attach, rename, or delete request to return a conflict.

To remove both resources, delete the sandbox first and wait for deletion.
Then delete the volume by ID when you no longer need its data. Use
`client.Volumes.Get`, `List`, and `Delete` to find and remove volumes.
Rename a detached volume with `Volume.Update`.

For an example that reads back saved data, see
[Carry a checkpoint between sandboxes](../workflows/reuse-a-volume.md).
