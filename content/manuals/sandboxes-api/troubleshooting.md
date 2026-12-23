---
title: Troubleshoot Sandbox API and SDK calls
linkTitle: Troubleshooting
description: Diagnose failed requests, retries, operation status, and incomplete output.
keywords: Docker Sandboxes, HTTP API, Go SDK, TypeScript SDK, errors
weight: 50
params:
  sidebar:
    group: Setup and support
aliases:
  - /ai/sandboxes-api/troubleshooting/
---

When a request fails, record the operation, HTTP status, and `X-Request-Id`
so you can trace the request. Include `error.code` and `error.details.reason`
when present. The response's `_info` field is a message for readers.

| Symptom | What to check |
| --- | --- |
| `400 Bad Request` with `BINDING_REJECTED` for a volume | [Resolve the kits](sdk/environments.md#preview-a-composition). Check that the [mount path](sdk/volumes.md#create-a-volume-and-mount-it-with-a-kit) matches a declared volume and that every kit declaring it marks it optional. |
| `401 Unauthorized` | Locally, sign in to the daemon with `sbx login`. In Cloud, check the endpoint and refresh the bearer token. If kit resolution fails, check that your [PAT has repository read access](authentication.md#authenticate-with-a-personal-access-token). |
| `403 Forbidden` | Check that the account has Cloud access and permission for the operation or resource. |
| `409 Conflict` | If a [secret already exists for the service](sdk/secrets.md#store-and-bind-a-token), reuse it. If the sandbox is still changing state, wait for the [operation](sdk/operations.md). |
| `412 Precondition Failed` | Fetch the current resource and review the change before retrying with the new ETag. |
| `429 Too Many Requests` | Check whether you hit a [rate limit or quota](#rate-limits-and-quotas) before retrying. |
| `503 Service Unavailable` | The [SDK retries automatically](#how-the-sdk-retries-requests). For direct HTTP requests, follow `Retry-After` and set a deadline. |
| `504` with `OUTCOME_UNKNOWN` | The request may have changed the resource. Check its state or replay the original request with the same idempotency key and body where supported. |
| Unsupported action | Check [deployment features](sdk/operations.md#check-what-your-deployment-serves) for the action and inputs. |
| Command failed or output is incomplete | Check the command's [exit status and output](sdk/processes.md). An HTTP request can succeed even when the command exits with an error. |
| A file transfer stopped after headers arrived | Check the transfer result against the expected byte count. See [Get file content](/reference/api/sandboxes/latest/operations/getSandboxFileContent/). |

## Rate limits and quotas

The Cloud API limits how quickly clients can send requests, including when
several clients share an outbound IP address. Limit concurrent requests and
space out [operation polling](sdk/operations.md#wait-for-a-mutation)
to reduce bursts. Local socket requests bypass the Cloud gateway. If a local
operation calls a hosted service, that service's limits can still apply.

A rate limit and a resource quota can both return HTTP `429` with
`error.code` set to `resource_exhausted`. The error reason and response
headers tell you whether to wait or investigate.

| Response | What to do |
| --- | --- |
| `error.details.reason` is `RATE_LIMITED` | Wait at least the number of seconds in `Retry-After` before retrying, and set a retry deadline. The `X-RateLimit-*` headers describe the shared gateway limit. |
| A quota or another limit is reported, or the `429` has no classified reason | Inspect the error and the operation's limits before retrying manually. If you've reached a resource quota, free capacity first. |

If you replay a write that supports idempotency, send the original
`Idempotency-Key` and request body.

In Go, use `errors.Is(err, sandbox.ErrRateLimited)` to check for a rate limit.

In TypeScript, check `error.reason === "RATE_LIMITED"` on a `SandboxApiError`.

<span id="how-the-go-sdk-retries-requests"></span>

## How the SDK retries requests

By default, the SDK makes up to four attempts per HTTP request, including
the first. To limit the total time spent on a call, set a context deadline
in Go or pass `{ signal: AbortSignal.timeout(10000) }` in TypeScript for
a 10-second deadline.

- For `503` responses and `429` responses marked `RATE_LIMITED`, the SDK
  waits one second unless the server supplies `Retry-After`. If the server
  asks it to wait more than 30 seconds, the SDK returns the error.
- For a `401` response, the SDK retries once without waiting.
- After a network error, both SDKs retry `GET` requests and requests with
  an idempotency key. TypeScript also retries `HEAD` requests.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

To change retry settings, pass `sandbox.WithClientRetryPolicy` when you
create the client.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Set `retryPolicy` when you create the client. For example,
`Client.local({ retryPolicy: { maxAttempts: 1 } })` disables retries.

{{< /tab >}}
{{< /tabs >}}

## Avoid overwriting changes

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

If multiple clients update the same sandbox, pass
`sandbox.WithClientConcurrencyChecks()` to `NewCloudClient`. When you rename
a sandbox with `box.Update`, the SDK sends the ETag from the sandbox handle
in the `If-Match` header. If the sandbox has changed, the API returns
`412 Precondition Failed`. Call `box.Refresh(ctx)` and review the current
state before deciding whether to apply the change again.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Set `concurrencyChecks: true` when you create the client. When you
rename a sandbox with `sandbox.update`, the SDK sends the handle's ETag in
`If-Match`. If the API returns `412 Precondition Failed`, call
`await sandbox.refresh()` and review the changes before retrying.

{{< /tab >}}
{{< /tabs >}}

## Inspect an error in your client

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

In Go, use `errors.As` to read details such as the HTTP status and request ID.
Use `errors.Is` to check for a specific SDK error, such as
`sandbox.ErrNotSupported` or `sandbox.ErrOutcomeUnknown`.

```go
_, err := client.Sandboxes.Get(ctx, id)
var apiErr *sandbox.Error
if errors.As(err, &apiErr) {
    fmt.Printf("HTTP %d, code %s, request %s\n",
        apiErr.StatusCode, apiErr.Code, apiErr.RequestID)
}
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

Use `SandboxApiError` to inspect an API response.

```typescript
import { SandboxApiError } from "@docker/sandbox-sdk";

try {
  await client.sandboxes.get(sandboxId);
} catch (error) {
  if (error instanceof SandboxApiError) {
    console.error(error.statusCode, error.code, error.requestId, error.reason);
  }
  throw error;
}
```

{{< /tab >}}
{{< /tabs >}}

The SDK reuses the idempotency key when the operation supports replay.
If you lose the response to a REST API [`exec` request](/reference/api/sandboxes/latest/operations/execProcess/),
check whether the command ran before sending it again.
