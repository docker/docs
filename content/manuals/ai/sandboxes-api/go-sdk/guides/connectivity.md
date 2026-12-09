---
title: Reach a service inside a sandbox
linkTitle: Connectivity
description: Publish a TCP port to reach a service inside a sandbox.
keywords: Docker Sandboxes, published ports, endpoint, SSH, Go SDK
weight: 70
aliases:
  - /ai/sandboxes-api/guides/connectivity/
---

Choose a published port to reach a service listening inside a sandbox. For an interactive command without opening a service port, use [process attach](processes.md#attach-to-a-terminal). Publishing a port can make the service reachable outside the sandbox. Apply appropriate access controls to the service.

## Publish a TCP port

Use your [local or Cloud connection](../../connect.md). Start your service first and make it listen on the sandbox interface. Save the URL reported for the port or its binding. When the application is finished, unpublish the port.

```go
port, err := box.CreatePort(ctx, 8080)
if err != nil {
    return err
}
defer box.DeletePort(ctx, 8080)

fmt.Println(port.URL, port.Bindings)
```

Use the published port before the enclosing function returns and runs the deferred `DeletePort` call. Read one publication with `GetPort` or list them with `ListPorts`.

For [endpoint tokens](/reference/api/sandboxes/latest/operations/createEndpointToken/) or [SSH certificates](/reference/api/sandboxes/latest/operations/createSshCertificate/), see the HTTP API reference.
