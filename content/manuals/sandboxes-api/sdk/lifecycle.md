---
title: Sandbox lifecycle
linkTitle: Lifecycle
description: Name and label sandboxes, check their status, set Cloud timeouts, and stop or delete sandboxes with the Go or TypeScript SDK.
keywords: Docker Sandboxes, lifecycle, HTTP API, Go SDK, TypeScript SDK
weight: 10
aliases:
  - /sandboxes-api/go-sdk/lifecycle/
  - /ai/sandboxes-api/go-sdk/lifecycle/
  - /ai/sandboxes-api/guides/lifecycle/
  - /ai/sandboxes-api/go-sdk/guides/lifecycle/
---

A sandbox can outlive the program that creates it. Save its ID so another
program can pick up the work, check the sandbox's status, or delete it.

## Create and find a sandbox

Use a [local or Cloud client](../connect.md) to create a sandbox.
This example creates a sandbox named `build-worker` and prints its ID
and status.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithCreateDisplayName("build-worker"),
)
if err != nil {
    return err
}
fmt.Println(box.ID(), box.Status())
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const sandbox = await client.sandboxes.create({
  displayName: "build-worker",
});
console.log(sandbox.id, sandbox.status);
```

This example leaves the sandbox running so you can reconnect by ID.
For a temporary sandbox, use `await using` as in the
[quickstart](get-started.md#run-a-command-locally). A handle returned by
`create()` owns the sandbox and deletes it on disposal. A handle returned
by `get()` leaves the sandbox running on disposal.

{{< /tab >}}
{{< /tabs >}}

The SDK waits until the sandbox is running. If you start a service inside
it, check that the service is ready before sending requests to it.

### IDs, names, and labels

The ID stays the same even if someone renames the sandbox.

In Cloud, you can also add labels when you create a sandbox, for example
to record the ID of a CI job. The local daemon in `sbx` v0.57.0 rejects
creation requests that include labels with HTTP `400 Bad Request`.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Use `client.Sandboxes.Get(ctx, id)` to find the sandbox by ID.
If you only know the name, use `client.Sandboxes.GetByDisplayName(ctx, "build-worker")`.
It returns `sandbox.ErrNotFound` if there's no exact match and
`sandbox.ErrDisplayNameNotUnique` if more than one sandbox matches.

In Cloud, pass `sandbox.WithSpecLabels(map[string]string{"job-id": "ci-4821"})`
to `client.Sandboxes.Create`. Read the job ID with `box.Info().Labels["job-id"]`.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Use `await client.sandboxes.get(sandboxId)` to find the sandbox by ID.
If you only know the name, use `await client.sandboxes.getByDisplayName("build-worker")`.
The SDK throws a `SandboxError` with code `not_found` if there's no exact
match and a `DisplayNameNotUniqueError` if more than one sandbox matches.

In Cloud, add `labels: { "job-id": "ci-4821" }` to the options you pass to
`client.sandboxes.create`. Read the job ID with `sandbox.info().labels?.["job-id"]`.

{{< /tab >}}
{{< /tabs >}}

Cloud supports up to 32 labels per sandbox. To find a sandbox by an external ID,
store the sandbox ID alongside it in your application. The list API can
filter by display name, kit name, and status, but not by label.

To identify a job running *inside* the sandbox, use a
[process tag](processes.md#find-and-stop-a-background-job).

## List sandboxes

Filter by status to list running sandboxes. As you loop over the
results, the SDK fetches each page. For an application that presents pages
of its own, use `client.Sandboxes.ListPage` in Go or `client.sandboxes.listPage`
in TypeScript.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
for await (const sandbox of client.sandboxes.list({ status: "running" })) {
  console.log(sandbox.id, sandbox.displayName);
}
```

{{< /tab >}}
{{< /tabs >}}

List results contain a summary. Refresh the sandbox before reading labels
or other details.

## Check sandbox status

The SDK caches the last status it received. If another client might have
changed the sandbox, refresh the handle first.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
if err := box.Refresh(ctx); err != nil {
    return err
}
fmt.Println(box.Status(), box.Info().Failure)
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
await sandbox.refresh();
console.log(sandbox.status, sandbox.info().failure);
```

{{< /tab >}}
{{< /tabs >}}

| Status | What it means |
| --- | --- |
| `creating` | Docker is provisioning the sandbox. |
| `starting` | A stopped sandbox is starting or resuming. |
| `running` | You can run commands in the sandbox. |
| `stopping` | The sandbox is stopping locally or hibernating in Cloud. |
| `stopped` | You can start the sandbox again. |
| `deleting` | Docker accepted the delete request. You can still read the sandbox until removal finishes. |
| `degraded` | Docker lost contact with the runtime. The sandbox may recover or enter the `failed` state. |
| `failed` | The sandbox can't recover. Check the failure information for details. |
| `unspecified` | The API didn't report a known state. |

To track a specific change, such as a request to start a sandbox, [wait
for the operation](operations.md#wait-for-a-mutation).

## Set a timeout

Local sandboxes have no deadline. By default, a Cloud sandbox runs for
one hour from creation. Running commands doesn't reset the timer.
At the deadline, Cloud stops sandboxes it can resume and deletes the rest.

If you set only the timeout, Cloud deletes the sandbox at the deadline.
To keep your work, set the action explicitly. This example uses a
[Cloud client](../authentication.md#sdk) to stop a sandbox after two hours.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const sandbox = await client.sandboxes.create({
  timeoutSeconds: 2 * 60 * 60,
  onTimeout: "stop",
});
console.log(sandbox.id, sandbox.info().onTimeout);
```

{{< /tab >}}
{{< /tabs >}}

Choose the action when you create the sandbox.

| Go | TypeScript | What happens at the deadline |
| --- | --- | --- |
| `sandbox.OnTimeoutStop` | `"stop"` | Cloud hibernates the sandbox so you can resume it later. The sandbox must support hibernation. |
| `sandbox.OnTimeoutDelete` | `"delete"` | Cloud deletes the sandbox and its files. Keep data you need in a [managed volume](volumes.md). |
| `sandbox.OnTimeoutRestart` | `"restart"` | Cloud restarts the sandbox. This action requires account permission. |

### Extend a Cloud deadline

If a running sandbox has 10 minutes left, renew its timeout to give it
30 minutes from the time of the request.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Use `box.RenewTimeout(ctx, 30*time.Minute)`.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Use `await sandbox.renewTimeout(30 * 60)`. The SDK takes a duration in seconds.

{{< /tab >}}
{{< /tabs >}}

Cloud rejects a request that would shorten the remaining time. Renewing
the timeout keeps the same action. The local daemon accepts the request
without changing the sandbox.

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

| Action | Go | TypeScript |
| --- | --- | --- |
| Stop | `box.Stop(ctx)` | `await sandbox.stop()` |
| Start | `box.Start(ctx)` | `await sandbox.start()` |
| Delete | `box.Delete(ctx)` | `await sandbox.delete()` |

If you cancel a request, use a separate context or abort signal for cleanup.

## Check a stopped sandbox

To check the status without starting the sandbox, [get the sandbox by ID](#ids-names-and-labels)
and [check its status](#check-sandbox-status).

Process and file requests can start the sandbox, even if you only list
processes or read a file. The local daemon starts it automatically. In Cloud,
the sandbox resumes only if auto-resume is enabled. You can't change that
setting through `/v0`. If it's off, start the sandbox first.
