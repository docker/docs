---
title: Deployment features and asynchronous operations
linkTitle: Features and operations
description: Discover what a deployment supports and track operations to their final state.
keywords: Docker Sandboxes, features, asynchronous operations, polling
weight: 120
aliases:
  - /sandboxes-api/go-sdk/operations/
  - /ai/sandboxes-api/go-sdk/operations/
  - /ai/sandboxes-api/guides/operations/
  - /ai/sandboxes-api/go-sdk/guides/operations/
---

Check which actions your daemon or Cloud deployment supports and track
long-running changes such as sandbox creation.

## Check what your deployment serves

Fetch the feature document with your [local or Cloud client](../connect.md).
An action with `served: true` is available. The document also lists supported
inputs and limits. Here, the action is reading a background process's output.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
features, err := client.Features.Get(ctx)
if err != nil {
    return err
}
fmt.Println(features.Actions["process.get_output"].Served)
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const features = await client.features.get();
console.log(features.actions["process.get_output"]?.served);
```

{{< /tab >}}
{{< /tabs >}}

The SDK checks advertised support for actions that require it. Your account
permissions still apply when you make the request.

## Wait for a mutation

A sandbox ID identifies the sandbox. An operation ID identifies a particular
change, such as creating that sandbox. The SDK's blocking lifecycle methods
poll for you. If you need the sandbox ID while creation is still in progress,
start the operation and wait for it separately.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
op, err := client.Sandboxes.BeginCreate(ctx)
if err != nil {
    return err
}
fmt.Println(op.ResourceID())

box, err := op.Wait(ctx)
if err != nil {
    return err
}
fmt.Println(box.Status())
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const op = await client.sandboxes.beginCreate();
console.log(op.resourceId);

const box = await op.wait();
console.log(box.status);
```

{{< /tab >}}
{{< /tabs >}}

If you cancel the wait, call it again with a fresh Go context or a fresh
`AbortSignal` in TypeScript. Keep the sandbox ID so you can clean up if the API
accepted the create request.

See [Troubleshooting](../troubleshooting.md) for conditional updates and
requests whose outcome is uncertain.
