---
title: Carry a checkpoint between sandboxes
linkTitle: Reuse a volume
description: Write a checkpoint, delete the sandbox, then read the checkpoint from a new sandbox.
keywords: Docker Sandboxes, volumes, persistence, Go SDK
weight: 40
aliases:
  - /ai/sandboxes-api/workflows/reuse-a-volume/
---

Use a volume when successive jobs need the same data. Create a managed volume, write a checkpoint in one sandbox, and verify that a second sandbox can read it.

## Prerequisites

Select a [local or Cloud connection](../../connect.md) that supports managed-volume creation and attachment. Set and export `KIT_REF` to a workload kit that runs shell commands and declares an optional managed volume. Set and export `VOLUME_PATH` to the absolute path declared by that kit. Check the [volume requirements](../guides/volumes.md) and resolve the kit before running the example.

## Run the workflow

Wait for the first sandbox's deletion before attaching the volume to the second. Read the checkpoint in the second sandbox before cleaning up.

Use [the Go volume methods](../guides/volumes.md#create-a-volume-and-mount-it-with-a-kit) to create and bind a volume. Write the checkpoint from the first sandbox, then call `box.Delete(ctx)`. Mount the same volume in a new sandbox and read the checkpoint before deleting the second sandbox and the volume.
