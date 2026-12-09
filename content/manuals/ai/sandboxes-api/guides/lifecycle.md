---
title: Sandbox lifecycle
linkTitle: Lifecycle
description: Create, find, stop, start, and remove local and Cloud sandboxes.
keywords: Docker Sandboxes, lifecycle, HTTP API, Go SDK
weight: 10
---

Choose [local or Cloud](../connect.md) before making requests. A sandbox gives a workload its own execution environment. Save the sandbox ID when you create it so a later request can find the same sandbox. Use [Kits and environments](environments.md) to choose what starts inside it.

## Create and find a sandbox

The API can create a sandbox immediately or return a pending operation. Wait for readiness before running a command. See [asynchronous operations](operations.md#wait-for-a-mutation) for the polling contract.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
box, err := client.Sandboxes.Create(ctx, "", sandbox.WithoutAutomaticBinding())
if err != nil {
    return err
}
fmt.Println(box.ID(), box.Status())
```

`Create` waits for readiness. In a separate request or a different application process, reopen an existing sandbox with `client.Sandboxes.Get(ctx, id)`.

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
curl -fsS --include --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --json '{}' "http://localhost/v0/sandboxes"
```

**Cloud**

```bash
curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{}' "https://public-api.docker.com/v0/sandboxes"
```

The response body contains the sandbox `id`. Save it as `SANDBOX_ID` after reviewing the response. To read the sandbox again:

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  "http://localhost/v0/sandboxes/$SANDBOX_ID" | jq '{id, status, display_name}'
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID" | jq '{id, status, display_name}'
```

{{< /tab >}}
{{< /tabs >}}

## List sandboxes

Filter by status when you only need running sandboxes. In HTTP, pass the response's `next_page_cursor` back as `page_cursor` and keep the original filter and order. The Go SDK's iterator advances through pages as you consume them. Use `ListPage` when the application exposes its own page boundaries.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --url-query 'filter=status=running' --url-query 'limit=20' \
  "http://localhost/v0/sandboxes" | jq .
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --url-query 'filter=status=running' --url-query 'limit=20' \
  "https://public-api.docker.com/v0/sandboxes" | jq .
```

{{< /tab >}}
{{< /tabs >}}

## Stop, restart, or delete

Stop a sandbox to end active execution and retain the sandbox for a later start. Delete it when you no longer need it. To retain selected files independently, use a [volume](volumes.md). Check [Snapshots and images](snapshots-images.md) when you need to create a different sandbox from captured state.

| Action | HTTP | Go |
| --- | --- | --- |
| Stop | `POST /v0/sandboxes/{id}/stop` | `box.Stop(ctx)` |
| Start | `POST /v0/sandboxes/{id}/start` | `box.Start(ctx)` |
| Extend its Cloud deadline | `POST /v0/sandboxes/{id}/renew-timeout` | `box.RenewTimeout(ctx, duration)` |
| Delete a disposable running sandbox | `DELETE /v0/sandboxes/{id}?force=true` | `box.Delete(ctx)` |

On the local daemon, renewing a timeout returns the sandbox without extending its lifetime. See [Cloud versus local](../cloud-vs-local.md) for other lifecycle differences.

Use a separate, bounded context for cleanup if the operation context can already be canceled. The [complete first-command example](../get-started.md#try-the-complete-example) handles this lifecycle in both interfaces.

## HTTP operation reference

- [Create a sandbox](/reference/api/sandboxes/latest/operations/createSandbox/)
- [List sandboxes](/reference/api/sandboxes/latest/operations/listSandboxes/)
- [Get a sandbox](/reference/api/sandboxes/latest/operations/getSandbox/)
- [Update a sandbox](/reference/api/sandboxes/latest/operations/updateSandbox/)
- [Delete a sandbox](/reference/api/sandboxes/latest/operations/deleteSandbox/)
- [Start a stopped sandbox](/reference/api/sandboxes/latest/operations/startSandbox/)
- [Stop a running sandbox](/reference/api/sandboxes/latest/operations/stopSandbox/)
- [Reset the absolute deadline of a sandbox to now plus the timeout](/reference/api/sandboxes/latest/operations/renewSandboxTimeout/)
