---
title: Sandbox lifecycle
linkTitle: Lifecycle
description: Name and label sandboxes, check their status, set Cloud timeouts, and stop or delete sandboxes with the Go SDK.
keywords: Docker Sandboxes, lifecycle, HTTP API, Go SDK
weight: 10
aliases:
  - /ai/sandboxes-api/go-sdk/lifecycle/
  - /ai/sandboxes-api/guides/lifecycle/
  - /ai/sandboxes-api/go-sdk/guides/lifecycle/
---

A sandbox can outlive the program that creates it. Save its ID so another
program can pick up the work, check the sandbox's status, or delete it.

## Create and find a sandbox

Use a [local or Cloud client](../connect.md) to create a sandbox.
Give it a display name you can recognize and use labels to associate it
with your application. This example creates a build worker and records
the ID of the CI job that uses it.

```go
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithCreateDisplayName("build-worker"),
    sandbox.WithSpecLabels(map[string]string{"job-id": "ci-4821"}),
)
if err != nil {
    return err
}
fmt.Println(box.ID(), box.Status())
```

`Create` waits until the sandbox is running. If you start a service inside
it, check that the service is ready before sending requests to it.

### IDs, names, and labels

Use `client.Sandboxes.Get(ctx, id)` to find the same sandbox later, even if
someone renames it. The ID stays the same for the lifetime of the sandbox.

If you only know the name, use
`client.Sandboxes.GetByDisplayName(ctx, "build-worker")`. It returns
`sandbox.ErrNotFound` if there's no exact match and
`sandbox.ErrDisplayNameNotUnique` if more than one sandbox matches.

Read the job ID with `box.Info().Labels["job-id"]`. You can store up to 32
labels on a sandbox. If you need to look up a sandbox by an external ID,
store the sandbox ID alongside it in your application. The list API can
filter by display name, kit name, and status, but not by label.

To identify a job running *inside* the sandbox, use a
[process tag](processes.md#find-and-stop-a-background-job).

## List sandboxes

Filter by status to list running sandboxes. As you loop over the
results, the SDK fetches each page. For an application that presents pages
of its own, use `client.Sandboxes.ListPage`.

```go
for box, err := range client.Sandboxes.List(ctx, sandbox.ListSandboxesOptions{
    Status: sandbox.SandboxStatusRunning,
}) {
    if err != nil {
        return err
    }
    fmt.Println(box.ID(), box.DisplayName())
}
```

The handles returned by `List` and `ListPage` contain a summary. Call
`box.Refresh(ctx)` before reading labels or other details from a list result.

## Check sandbox status

`box.Status()` returns the last status the SDK received. If another client
might have changed the sandbox, call `box.Refresh(ctx)` first.

| Status | What it means |
| --- | --- |
| `creating` | Docker is provisioning the sandbox. |
| `starting` | A stopped sandbox is starting or resuming. |
| `running` | You can run commands in the sandbox. |
| `stopping` | The sandbox is stopping locally or hibernating in Cloud. |
| `stopped` | You can start the sandbox again. |
| `deleting` | Docker accepted the delete request. You can still read the sandbox until removal finishes. |
| `degraded` | Docker lost contact with the runtime. The sandbox may recover or enter the `failed` state. |
| `failed` | The sandbox can't recover. Check `box.Info().Failure` for details. |
| `unspecified` | The API didn't report a known state. |

To track a specific change, such as a request to start a sandbox, [wait
for the operation](operations.md#wait-for-a-mutation).

## Set a timeout

Local sandboxes have no deadline. By default, a Cloud sandbox runs for
**one hour** from creation. Running commands doesn't reset the timer.
At the deadline, Cloud stops sandboxes it can resume and deletes the rest.

If you set only `WithSpecTimeout`, Cloud deletes the sandbox at the deadline.
To keep your work, set the action explicitly. This example uses a
[Cloud client](../authentication.md#go-sdk) and the Go `time` package to
stop a sandbox after two hours.

```go
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithSpecTimeout(2*time.Hour),
    sandbox.WithSpecOnTimeout(sandbox.OnTimeoutStop),
)
if err != nil {
    return err
}
fmt.Println(box.ID(), box.Info().OnTimeout)
```

Choose the action when you create the sandbox. You can read it later with
`box.Info().OnTimeout`.

| Action | What happens at the deadline |
| --- | --- |
| `sandbox.OnTimeoutStop` | Cloud hibernates the sandbox so you can resume it later. The sandbox must support hibernation. |
| `sandbox.OnTimeoutDelete` | Cloud deletes the sandbox and its files. Keep data you need in a [managed volume](volumes.md). |
| `sandbox.OnTimeoutRestart` | Cloud restarts the sandbox. This action requires account permission. |

### Extend a Cloud deadline

If a running sandbox has 10 minutes left, calling
`box.RenewTimeout(ctx, 30*time.Minute)` gives it 30 minutes from now.
Cloud rejects a request that would shorten the remaining time. Renewing
the timeout keeps the same action.

The local daemon accepts `RenewTimeout` without changing the sandbox.

## Stop, restart, or delete

- **Local** — Stopping the sandbox ends all running processes and keeps
  the files. If you interrupt a build, run it again when you restart the
  sandbox.
- **Cloud** — Stopping the sandbox hibernates it. When you start it again,
  processes resume with their memory and files intact.

Delete the sandbox when you're done. To keep selected files independently,
store them on a [volume](volumes.md). In Cloud, you can also
[take a snapshot](/reference/api/sandboxes/latest/operations/createSnapshot/)
to create another sandbox from that state.

| Action | Go method |
| --- | --- |
| Stop | `box.Stop(ctx)` |
| Start | `box.Start(ctx)` |
| Delete a disposable running sandbox | `box.Delete(ctx)` |

If the operation context can be canceled before cleanup runs, give cleanup
its own context with a deadline.

## Check a stopped sandbox

To check the status without starting the sandbox, call
`client.Sandboxes.Get(ctx, id)` and read `box.Status()` on the returned handle.

Process and file requests can start the sandbox, even if you only list
processes or read a file. The local daemon starts it automatically. In Cloud,
the sandbox resumes only if auto-resume is enabled. You can't change that
setting through `/v0`. If it's off, call `box.Start(ctx)` first.
