---
title: Snapshots and images
linkTitle: Snapshots and images
description: Capture sandbox state, restore it, or prepare a reusable image.
keywords: Docker Sandboxes, snapshots, images, persistence
weight: 60
---

Use the [Cloud connection](../connect.md#cloud) for snapshot and image management. For a session-level example, see [Save and resume an agent's work](../workflows/save-agent-state.md). Choose a snapshot to capture the state of a sandbox for later restoration. Choose an image when you need a prepared artifact for running another workload or pulling it into a registry tool. Choose a [volume](volumes.md) when you need to retain selected data independently.

| Capture mode | What it preserves | What to consider |
| --- | --- | --- |
| `disk` | Sandbox disk state | Use this mode if the snapshot will be the source for an image. |
| `all` | Disk and memory state | Capturing memory ends the source sandbox. Check support before using it. |

## Capture and restore a disk snapshot

Set `SANDBOX_ID` to the source sandbox ID and `SNAPSHOT_NAME` to a unique
name. For disk capture, use a sandbox started from a publicly readable image.

```bash
jq -n --arg name "$SNAPSHOT_NAME" '{display_name:$name,capture_mode:"disk"}' |
  curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- \
    "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/snapshots"
```

Set `SNAPSHOT_ID` to the `id` in the response body. If the response is
`202`, [wait for the operation](operations.md#wait-for-a-mutation) before
restoring the snapshot.

```bash
curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{}' "https://public-api.docker.com/v0/snapshots/$SNAPSHOT_ID/restore"
```

Save the new sandbox ID from the restore response. Wait for readiness before running commands.

## Prepare an image

Use a completed disk snapshot as an image source. Choose a unique `IMAGE_NAME`:

```bash
jq -n --arg name "$IMAGE_NAME" --arg id "$SNAPSHOT_ID" \
  '{display_name:$name,from_snapshot:{snapshot_id:$id}}' |
  curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- "https://public-api.docker.com/v0/images"
```

Check the create operation for other sources and required parameters. Image creation can return an asynchronous operation. After it succeeds, use the pull-spec operation when a registry client needs short-lived pull information, or the export operation to retrieve image data. Delete snapshots and images individually after their consumers are finished.

Snapshot and image management use the HTTP API. The Go SDK can work with the resulting sandbox through its ID.

## HTTP operation reference

- [List images](/reference/api/sandboxes/latest/operations/listImages/)
- [Create an image](/reference/api/sandboxes/latest/operations/createImage/)
- [Get an image](/reference/api/sandboxes/latest/operations/getImage/)
- [Update an image](/reference/api/sandboxes/latest/operations/updateImage/)
- [Delete an image](/reference/api/sandboxes/latest/operations/deleteImage/)
- [Get the material needed to pull an image](/reference/api/sandboxes/latest/operations/getImagePullSpec/)
- [Download an image archive](/reference/api/sandboxes/latest/operations/exportImage/)
- [Snapshot a sandbox](/reference/api/sandboxes/latest/operations/createSnapshot/)
- [List snapshots](/reference/api/sandboxes/latest/operations/listSnapshots/)
- [Get a snapshot](/reference/api/sandboxes/latest/operations/getSnapshot/)
- [Delete a snapshot](/reference/api/sandboxes/latest/operations/deleteSnapshot/)
- [Restore a snapshot into a new sandbox](/reference/api/sandboxes/latest/operations/restoreSnapshot/)
