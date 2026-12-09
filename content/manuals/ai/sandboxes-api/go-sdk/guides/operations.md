---
title: Deployment features and asynchronous operations
linkTitle: Features and operations
description: Discover what a deployment supports and track operations to their final state.
keywords: Docker Sandboxes, features, asynchronous operations, polling
weight: 120
aliases:
  - /ai/sandboxes-api/guides/operations/
---

## Check what your deployment serves

Set up the [local or Cloud connection](../../connect.md) for your target. Use the feature document to discover supported actions, optional inputs and limits before presenting an option to a caller. The API can describe an operation even when the deployment doesn't serve it. An action is available when its entry reports `served: true`.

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

## Wait for a mutation

The sandbox ID identifies the resource. The operation ID identifies a particular change to it.

The blocking lifecycle methods poll automatically. Use a `Begin` method to obtain the resource ID before the change finishes:

```go
operation, err := client.Sandboxes.BeginCreate(ctx, sandbox.WithoutAutomaticBinding())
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

For conditional updates or an uncertain result after a connection failure, see [Troubleshooting](../../troubleshooting.md).
