---
title: Troubleshoot Sandbox API and SDK calls
linkTitle: Troubleshooting
description: Diagnose failed requests, retries, operation status, and incomplete output.
keywords: Docker Sandboxes, HTTP API, Go SDK, errors
weight: 50
---

Record the operation, HTTP status, API error code, and `X-Request-Id` when investigating a failed request. The JSON error envelope contains `error.code` and, when available, `error.details.reason`. The response's `_info` is advisory text for humans.

| Symptom | What to check |
| --- | --- |
| `401 Unauthorized` | For local calls, check the daemon is signed in with `sbx login`. For Cloud, check the endpoint and refresh the bearer token. See [Connect](connect.md). |
| `403 Forbidden` | Verify the authenticated account has Cloud access and permission for the resource or action. |
| `409 Conflict` | Read the reason and current resource state. A sandbox in transition may need to finish an [operation](guides/operations.md). |
| `412 Precondition Failed` | Fetch the current resource and review the change before retrying a conditional write with its new ETag. |
| `429 Too Many Requests` | Check the [rate limit and quota guidance](#rate-limits-and-quotas) before retrying. |
| `503 Service Unavailable` | Honor `Retry-After` and give retries a deadline. Confirm the action can be retried safely. |
| `504` with `OUTCOME_UNKNOWN` | The mutation may have applied. Check the resource or use the original idempotency key and request body where replay is supported. |
| Unsupported action | Inspect [deployment features](guides/operations.md#check-what-your-deployment-serves), including supported inputs. |
| Command failed or output is incomplete | Check [exit status, truncation, and retained output](guides/processes.md). A successful HTTP exchange can still contain a nonzero command exit. |
| A file transfer stopped after headers arrived | Check the transfer result and expected bytes. See [Files](guides/files.md). |

## Rate limits and quotas

The Cloud API limits request rates, including requests from clients sharing
an outbound IP address. Pace bursts, limit concurrency, and space out
[operation polling](guides/operations.md#wait-for-a-mutation). Local socket
requests bypass the Cloud gateway. Operations that depend on a hosted
service can still encounter limits from that service.

Both rate limits and resource quotas can return HTTP `429` with
`error.code` set to `resource_exhausted`. Check the reason and response
headers to decide what to do.

| Response | What to do |
| --- | --- |
| `error.details.reason` is `RATE_LIMITED` | Wait at least the number of seconds in `Retry-After` before retrying. Bound retries with a deadline. Any `X-RateLimit-*` headers cover only the shared gateway limit. |
| A quota or another limit is reported, or the `429` has no classified reason | Skip automatic retries. Inspect the error and the operation's limits. For a resource quota, free capacity before trying again. |

With curl, use the [error inspection example](#inspect-an-error-in-your-client)
to see the body and headers before deciding whether to resend the request.
When replaying a write that supports idempotency, reuse the original
`Idempotency-Key` and request body.

The Go SDK retries only `429` responses classified as `RATE_LIMITED`.
Its default policy allows four attempts total and waits up to 30 seconds
between attempts, within the call's context deadline. `Cmd.Exec` returns the
rate-limit error immediately. Test for that error with
`errors.Is(err, sandbox.ErrRateLimited)`.

## Inspect an error in your client

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

Use `errors.As` to read the structured API error. Use `errors.Is` to test an SDK sentinel such as `sandbox.ErrNotSupported` or `sandbox.ErrOutcomeUnknown`.

```go
_, err := client.Sandboxes.Get(ctx, id)
var apiErr *sandbox.Error
if errors.As(err, &apiErr) {
    fmt.Printf("HTTP %d, code %s, request %s\n",
        apiErr.StatusCode, apiErr.Code, apiErr.RequestID)
}
```

{{< /tab >}}
{{< tab name="curl" >}}

Use `--fail-with-body` to keep the error body and return a nonzero shell status. `--include` shows response headers, including the request ID:

**Local**

```bash
curl --silent --show-error --fail-with-body --include --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  "http://localhost/v0/sandboxes/$SANDBOX_ID"
```

**Cloud**

```bash
curl --silent --show-error --fail-with-body --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID"
```

{{< /tab >}}
{{< /tabs >}}

Use a context deadline for SDK calls and a time limit for curl. The SDK applies bounded retries and reuses the idempotency key when the operation supports replay. An exec request can run a command even if the response is lost, so inspect its effects before issuing it again.
