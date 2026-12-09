---
title: Carry a checkpoint between sandboxes
linkTitle: Reuse a volume
description: Write a checkpoint, delete the sandbox, then read the checkpoint from a new sandbox.
keywords: Docker Sandboxes, volumes, persistence, Go SDK
weight: 40
aliases:
  - /ai/sandboxes-api/workflows/reuse-a-volume/
---

If one job picks up where another left off, save its checkpoint on a managed
volume. This walkthrough writes a checkpoint in one sandbox, deletes that
sandbox, and reads the file from a second sandbox.

## Prerequisites

- A [local or Cloud connection](../../connect.md) that supports creating and attaching managed volumes.
- A kit that runs shell commands and declares a managed volume.

See the [volume guide](../guides/volumes.md) for attachment rules and how to
find the path a kit declares.

## Run the workflow

1. [Create a volume and mount it with a kit](../guides/volumes.md#create-a-volume-and-mount-it-with-a-kit).
   Write a checkpoint file to that path from inside the sandbox.
2. Delete the first sandbox with `box.Delete(ctx)`. Wait for deletion to
   finish so the volume is free to attach to another sandbox.
3. Create a second sandbox with the same volume ID and read the checkpoint
   from the mount path. When you're done, delete the second sandbox, then
   delete the volume.
