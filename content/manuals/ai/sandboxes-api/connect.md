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

The local API requires the experimental Runtime backend. Enable it for the daemon.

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

Package-level Go functions such as `sandbox.CreateSandbox` connect to the
local daemon by default. If you need a client instance, call
`sandbox.NewLocalClient()`.

```go
client, err := sandbox.NewLocalClient()
```

To connect your Go client to a different daemon, pass that daemon's socket
path to `sandbox.WithSocketPath`. Get the path from `sbx daemon status`.

The [REST API quickstart](http-api/get-started.md#run-a-command-locally) shows
how to send requests to the local daemon on macOS, Linux, and Windows.

## Cloud

Follow [Cloud authentication](authentication.md) to set up a Cloud
client in Go or get a bearer token for direct HTTP requests.

To use package-level functions such as `sandbox.CreateSandbox` with Cloud, pass
the Cloud client to `sandbox.SetDefaultClient`. Use Cloud resource IDs for Cloud
requests.

## Check support

See [Feature availability](cloud-vs-local.md) to compare local and Cloud support.
Check [deployment features](go-sdk/operations.md#check-what-your-deployment-serves)
for the actions your target and daemon version support.
