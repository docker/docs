---
title: Persistent volumes and local directories
linkTitle: Volumes
description: Reuse files across sandboxes with a managed volume or mount a local directory as the workspace.
keywords: Docker Sandboxes, volumes, persistent storage, Go SDK, TypeScript SDK
weight: 50
aliases:
  - /sandboxes-api/go-sdk/volumes/
  - /ai/sandboxes-api/go-sdk/volumes/
  - /ai/sandboxes-api/guides/volumes/
  - /ai/sandboxes-api/go-sdk/guides/volumes/
---

A managed volume keeps files after you delete a sandbox. Use one for data
another sandbox needs, such as a build cache or a checkpoint. To move a file
between your application and a sandbox, use the
[file-content API](/reference/api/sandboxes/latest/operations/getSandboxFileContent/).
For local transfers, [install the `sbx` nightly build](../connect.md#local).

To capture a sandbox for later restore, see
[Create snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/).

## Create a volume and mount it with a kit

[Check that your deployment supports creating and attaching managed volumes](../cloud-vs-local.md#check-your-target).
A kit must declare a volume at the mount path. Every kit that declares that
path must mark the volume as optional.

Before running the example, replace the placeholder `example/data-mixin`
with your mixin and `/home/agent/data` with its volume path.
[Resolve the kits](environments.md#preview-a-composition) and check that
the volume capability for that path has `optional: true`. Choose a volume
name that's unique in your account.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
volume, err := client.Volumes.Create(ctx, "agent-data")
if err != nil {
    return err
}
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithSpecKit("sbx/shell"),
    sandbox.WithSpecKit("example/data-mixin"),
    sandbox.WithSpecVolume("/home/agent/data", volume.ID()),
)
if err != nil {
    return err
}
fmt.Println(box.ID(), volume.ID())
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const volume = await client.volumes.create("agent-data");
console.log("Volume ID:", volume.id);

const sandbox = await client.sandboxes.create({
  kits: ["sbx/shell", "example/data-mixin"],
  volumes: [{ path: "/home/agent/data", volumeId: volume.id }],
});
console.log("Sandbox ID:", sandbox.id);
```

{{< /tab >}}
{{< /tabs >}}

If sandbox creation fails, the volume still exists. Keep its ID so you can
attach it to another sandbox or delete it.

In Cloud, each sandbox can attach one managed volume. Only one sandbox can
hold a volume at a time, so release the first attachment before reusing it.

## Reuse or remove the volume

Read and write files at the mount path inside the sandbox. To retrieve those
files in a later sandbox, attach the same volume by ID. An existing attachment
can cause an attach, rename, or delete request to return a conflict.

To remove both resources, delete the sandbox first and wait for deletion.
Then delete the volume when you no longer need its data.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Use `client.Volumes.Get`, `List`, and `Delete` to find and remove volumes.
Rename a detached volume with `Volume.Update`.

{{< /tab >}}
{{< tab name="TypeScript" >}}

To find a volume, use `await client.volumes.get(volumeId)` or iterate over
`client.volumes.list()`. Rename a detached volume with `await volume.update({ displayName })`.

```typescript
await sandbox.delete();
await volume.delete();
```

{{< /tab >}}
{{< /tabs >}}

## Mount a local directory

To work on files from your machine, mount a directory as the workspace
when you create a local sandbox. The sandbox can write to this directory,
so changes are visible on your host.

Use a [local client](../connect.md#local) and specify an absolute path.
This example mounts the current directory.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
dir, err := os.Getwd()
if err != nil {
    return err
}
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithSpecStorageMount(sandbox.StorageMount{
        Role:     sandbox.StorageRoleWorkspace,
        HostPath: dir,
    }),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const sandbox = await client.sandboxes.create({
  storageMounts: [{ role: "workspace", hostPath: process.cwd() }],
});
console.log(sandbox.id);
```

{{< /tab >}}
{{< /tabs >}}

If you mount more than one directory, choose exactly one writable workspace.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Use `StorageRoleWorkspace` for the workspace and `StorageRoleAttachment` for
the others. Set `ReadOnly: true` on attachments the sandbox only needs to read.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Use `role: "workspace"` for the workspace and `role: "attachment"` for the
others. Set `readOnly: true` on attachments the sandbox only needs to read.

{{< /tab >}}
{{< /tabs >}}
