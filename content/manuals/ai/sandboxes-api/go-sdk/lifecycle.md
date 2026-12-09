---
title: Sandbox lifecycle
linkTitle: Lifecycle
description: Create, find, stop, start, and remove local and Cloud sandboxes.
keywords: Docker Sandboxes, lifecycle, HTTP API, Go SDK
weight: 10
aliases:
  - /ai/sandboxes-api/guides/lifecycle/
  - /ai/sandboxes-api/go-sdk/guides/lifecycle/
---

A sandbox has its own ID. Save that ID when you create the sandbox so another
request or application process can find it later. The same Go methods manage
[local and Cloud sandboxes](../connect.md).

## Create and find a sandbox

`CreateSandbox` waits until the sandbox is running and gives you a handle.
To choose what runs inside it, see [Kits and environments](environments.md).

```go
box, err := sandbox.CreateSandbox(ctx)
if err != nil {
    return err
}
fmt.Println(box.ID(), box.Status())
```

When you need that sandbox again, pass its ID to `sandbox.GetSandbox(ctx, id)`.

## List sandboxes

Filter by status to list running sandboxes. As you loop over the
results, the SDK fetches each page. For an application that presents pages
of its own, use `client.Sandboxes.ListPage`.

```go
for box, err := range sandbox.ListSandboxes(ctx, sandbox.SandboxListOptions{
    Status: sandbox.SandboxStatusRunning,
}) {
    if err != nil {
        return err
    }
    fmt.Println(box.ID(), box.DisplayName())
}
```

## Stop, restart, or delete

Stop a sandbox to end active work and keep the sandbox for later. Delete it
when you're done. To keep selected files independently, store them on a
[volume](volumes.md). In Cloud, you can also
[take a snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/)
to create another sandbox from that state.

| Action | Go method |
| --- | --- |
| Stop | `box.Stop(ctx)` |
| Start | `box.Start(ctx)` |
| Extend its Cloud deadline | `box.RenewTimeout(ctx, duration)` |
| Delete a disposable running sandbox | `box.Delete(ctx)` |

Timeout extensions apply in Cloud. On the local daemon, `RenewTimeout`
returns the sandbox with its original lifetime. See
[feature availability](../cloud-vs-local.md) for other differences.

If the operation context can be canceled before cleanup runs, give cleanup
its own context with a deadline.
