---
title: Deployment features and asynchronous operations
linkTitle: Features and operations
description: Discover what a deployment supports and track operations to their final state.
keywords: Docker Sandboxes, features, asynchronous operations, polling
weight: 120
---

The [HTTP reference](/reference/api/sandboxes/latest/) shows Cloud URLs.
For local requests, use the same operation paths over the [daemon socket](../connect.md#local).

## Check what your deployment serves

Set up the [local or Cloud connection](../connect.md) for your target. Use the feature document to discover supported actions, optional inputs and limits before presenting an option to a caller. The API can describe an operation even when the deployment doesn't serve it. An action is available when its entry reports `served: true`.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
features, err := client.Features.Get(ctx)
if err != nil {
    return err
}
if !features.Actions["process.get_output"].Served {
    return sandbox.ErrNotSupported
}
```

The SDK checks advertised support for actions that require it. A feature check can report deployment support separately from an account's access to a resource.

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  "http://localhost/v0/features" | jq '.actions["process.get_output"]'
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com/v0/features" | jq '.actions["process.get_output"]'
```

{{< /tab >}}
{{< /tabs >}}

## Wait for a mutation

The sandbox ID identifies the resource. The operation ID identifies a particular change to it. A `202 Accepted` response carries a `Location` that points to the operation. When the operation reports `succeeded`, read the resource as needed. On `failed`, inspect `failure`.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

The blocking lifecycle methods poll automatically. Use a `Begin` method to obtain the resource ID before the change finishes:

```go
operation, err := client.Sandboxes.BeginCreate(ctx, "", sandbox.WithoutAutomaticBinding())
if err != nil {
    return err
}
fmt.Println(operation.ResourceID())
created, err := operation.Wait(ctx)
if err != nil {
    return err
}
fmt.Println(created.Status())
```

A canceled `Wait` can be called again with a fresh context. Keep the resource ID so you can also clean up a sandbox whose create was accepted.

{{< /tab >}}
{{< tab name="curl" >}}

Set `OPERATION_PATH` to the path returned in `Location`, such as
`/v0/operations/OPERATION_ID`. Poll on the same API host, with a delay
between requests and a deadline for the overall wait:

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  "http://localhost$OPERATION_PATH" | jq '{status, resource, failure}'
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com$OPERATION_PATH" | jq '{status, resource, failure}'
```

Stop polling when the operation succeeds or fails. If a poll is rate limited,
follow [the retry guidance](../troubleshooting.md#rate-limits-and-quotas).
To observe progress on a single connection, use the server-sent events endpoint.

{{< /tab >}}
{{< /tabs >}}

For conditional updates or an uncertain result after a connection failure, see [Troubleshooting](../troubleshooting.md).

## HTTP operation reference

- [Describe the behaviour and limits of every operation](/reference/api/sandboxes/latest/operations/getFeatures/)
- [Return the OpenAPI document of this API](/reference/api/sandboxes/latest/operations/getOpenAPIDocument/)
- [Get an operation](/reference/api/sandboxes/latest/operations/getOperation/)
- [Follow an operation as an event stream](/reference/api/sandboxes/latest/operations/getOperationEvents/)
