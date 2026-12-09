---
title: Troubleshoot Sandbox API and SDK calls
linkTitle: Troubleshooting
description: Diagnose failed requests, retries, operation status, and incomplete output.
keywords: Docker Sandboxes, HTTP API, Go SDK, errors
weight: 50
params:
  sidebar:
    group: Setup and support
---

When a request fails, record the operation, HTTP status, and `X-Request-Id`
so you can trace the request. Include `error.code` and `error.details.reason`
when present. The response's `_info` field is a message for readers.

| Symptom | What to check |
| --- | --- |
| `401 Unauthorized` | Locally, sign in to the daemon with `sbx login`. In Cloud, check the endpoint and refresh the bearer token. See [Setup](connect.md). |
| `403 Forbidden` | Check that the account has Cloud access and permission for the operation or resource. |
| `409 Conflict` | Check the reason and the resource's state. If the sandbox is still changing state, wait for the [operation](go-sdk/guides/operations.md). |
| `412 Precondition Failed` | Fetch the current resource and review the change before retrying with the new ETag. |
| `429 Too Many Requests` | Check whether you hit a [rate limit or quota](#rate-limits-and-quotas) before retrying. |
| `503 Service Unavailable` | Confirm it's safe to retry. Wait as directed by `Retry-After` and give retries a deadline. |
| `504` with `OUTCOME_UNKNOWN` | The request may have changed the resource. Check its state or replay the original request with the same idempotency key and body where supported. |
| Unsupported action | Check [deployment features](go-sdk/guides/operations.md#check-what-your-deployment-serves) for the action and inputs. |
| Command failed or output is incomplete | Check the command's [exit status and output](go-sdk/guides/processes.md). An HTTP request can succeed even when the command exits with an error. |
| A file transfer stopped after headers arrived | Check the transfer result against the expected byte count. See [Get file content](/reference/api/sandboxes/latest/operations/getSandboxFileContent/). |

## Rate limits and quotas

The Cloud API limits how quickly clients can send requests, including when
several clients share an outbound IP address. Limit concurrent requests and
space out [operation polling](go-sdk/guides/operations.md#wait-for-a-mutation)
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

For HTTP `429` responses, the Go SDK retries only those classified as
`RATE_LIMITED`. By default, it makes up to four attempts and waits up to
30 seconds between them, within the call's context deadline. `Cmd.Exec`
returns the rate-limit error immediately. Check for it with
`errors.Is(err, sandbox.ErrRateLimited)`.

## Inspect an error in your client

In Go, use `errors.As` to read details such as the HTTP status and request ID.
Use `errors.Is` to check for a specific SDK error, such as
`sandbox.ErrNotSupported` or `sandbox.ErrOutcomeUnknown`.

```go
_, err := sandbox.GetSandbox(ctx, id)
var apiErr *sandbox.Error
if errors.As(err, &apiErr) {
    fmt.Printf("HTTP %d, code %s, request %s\n",
        apiErr.StatusCode, apiErr.Code, apiErr.RequestID)
}
```

Set a context deadline to bound SDK calls and retries. The SDK reuses the
idempotency key when the operation supports replay. If an exec response is
lost, the command may already have run. Check its effects before sending
the request again.
