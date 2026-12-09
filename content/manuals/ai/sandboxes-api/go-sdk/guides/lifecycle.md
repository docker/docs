---
title: Sandbox lifecycle
linkTitle: Lifecycle
description: Create, find, stop, start, and remove local and Cloud sandboxes.
keywords: Docker Sandboxes, lifecycle, HTTP API, Go SDK
weight: 10
aliases:
  - /ai/sandboxes-api/guides/lifecycle/
---

Choose [local or Cloud](../../connect.md) before making requests. A sandbox gives a workload its own execution environment. Save the sandbox ID when you create it so a later request can find the same sandbox. Use [Kits and environments](environments.md) to choose what starts inside it.

## Create and find a sandbox

```go
box, err := client.Sandboxes.Create(ctx, sandbox.WithoutAutomaticBinding())
if err != nil {
    return err
}
fmt.Println(box.ID(), box.Status())
```

`Create` waits for readiness. In a separate request or a different application process, reopen an existing sandbox with `client.Sandboxes.Get(ctx, id)`.

## List sandboxes

Filter by status when you only need running sandboxes. The Go SDK's iterator advances through pages as you consume them. Use `ListPage` when the application exposes its own page boundaries.

```go
for box, err := range client.Sandboxes.List(ctx, sandbox.SandboxListOptions{
    Status: sandbox.SandboxStatusRunning,
}) {
    if err != nil {
        return err
    }
    fmt.Println(box.ID(), box.DisplayName())
}
```

## Stop, restart, or delete

Stop a sandbox to end active execution and retain the sandbox for a later start. Delete it when you no longer need it. To retain selected files independently, use a [volume](volumes.md). Check [snapshot operation](/reference/api/sandboxes/latest/operations/createSnapshot/) when you need to create a different sandbox from captured state.

| Action | Go method |
| --- | --- |
| Stop | `box.Stop(ctx)` |
| Start | `box.Start(ctx)` |
| Extend its Cloud deadline | `box.RenewTimeout(ctx, duration)` |
| Delete a disposable running sandbox | `box.Delete(ctx)` |

On the local daemon, renewing a timeout returns the sandbox without extending its lifetime. See [Cloud versus local](../../cloud-vs-local.md) for other lifecycle differences.

Use a separate, bounded context for cleanup if the operation context can already be canceled. The [first-command quickstart](../get-started.md#run-a-command-locally) shows this lifecycle.
