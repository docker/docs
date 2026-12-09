---
title: Set up the Sandboxes API and Go SDK
linkTitle: Setup
description: Set up the local daemon or sign in to use the Cloud API.
keywords: Docker Sandboxes, local daemon, Unix socket, Go SDK, Cloud
weight: 30
params:
  sidebar:
    group: Setup and support
---

## Local

Install [`sbx` v0.56.0 or later](/manuals/ai/sandboxes/install.md) and sign in with
`sbx login`. The daemon uses this sign-in for local API requests.

Enable the experimental Runtime backend. This setting applies to the whole daemon.

```bash
sbx settings set platform.allowExperimentalFeatures true
sbx settings set feature.runtime-backend true
```

If your build exposes a separate `feature.public-api` flag, also run
`sbx settings set feature.public-api true`.

Restarting the daemon can interrupt running sandboxes. Save your work, then
restart the daemon and check its status.

```bash
sbx daemon restart
sbx daemon status
```

Package-level functions such as `sandbox.CreateSandbox` use the local daemon
by default. Use `sandbox.NewLocalClient()` when you need an explicit client:

```go
client, err := sandbox.NewLocalClient()
```

For a different daemon instance, pass its socket path from `sbx daemon status`
to `sandbox.WithSocketPath`. To connect with curl, follow the
[HTTP quickstart](http-api/get-started.md#run-a-command-locally).

## Cloud

Follow [Cloud authentication](authentication.md) to set up a Cloud
client in Go or get a bearer token for direct HTTP requests.

To use package-level functions such as `sandbox.CreateSandbox` with Cloud, pass
the Cloud client to `sandbox.SetDefaultClient`. Use Cloud resource IDs for Cloud
requests.

## Check support

See [Feature availability](cloud-vs-local.md) to compare local and Cloud support.
Check [deployment features](go-sdk/guides/operations.md#check-what-your-deployment-serves)
for the actions your target and daemon version support.
