---
title: Set up the Sandboxes API and Go SDK
linkTitle: Local and Cloud setup
description: Set up the local daemon or sign in to use the Cloud API.
keywords: Docker Sandboxes, local daemon, Unix socket, Go SDK, Cloud
weight: 30
params:
  sidebar:
    group: Setup and support
---

## Local

Install [`sbx` v0.56.0 or later](/manuals/ai/sandboxes/install.md) and sign in with `sbx login`. Local API requests use the daemon's stored login and carry no bearer token.

Enable the experimental Runtime backend. This setting applies to the whole daemon.

```bash
sbx settings set platform.allowExperimentalFeatures true
sbx settings set feature.runtime-backend true
```

If your build exposes a separate `feature.public-api` flag, also run `sbx settings set feature.public-api true`.

Save your work before restarting the daemon. A restart can interrupt running sandboxes.

```bash
sbx daemon restart
sbx daemon status
```

Use `sandbox.NewLocalClient()` for the default daemon. On Linux and macOS it discovers the Unix socket. On Windows it uses the daemon's named pipe. For a different daemon instance, pass the path reported by `sbx daemon status` to `sandbox.WithSocketPath`.

```go
client, err := sandbox.NewLocalClient()
if err != nil {
    return err
}
```

## Cloud

Set up credentials using [Authentication](/ai/sandboxes-api/authentication/). Resource IDs are specific to their deployment. Use a Cloud sandbox ID for a Cloud request.

Use `sandbox.NewCloudClient` with the credentials from [Authentication](/ai/sandboxes-api/authentication/).

## Check support

See [Local and Cloud API support](cloud-vs-local.md) for differences between the targets, or follow the [HTTP quickstart](http-api/get-started.md) to connect with curl. Check [deployment features](go-sdk/guides/operations.md#check-what-your-deployment-serves) for the actions your target and daemon version support.
