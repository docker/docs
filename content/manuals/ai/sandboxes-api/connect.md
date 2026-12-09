---
title: Connect to a local or Cloud sandbox
linkTitle: Connect
description: Configure the local daemon socket or the Cloud endpoint for examples.
keywords: Docker Sandboxes, local daemon, Unix socket, Go SDK, Cloud
weight: 15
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

Use the reported socket to connect.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

Use `sandbox.NewLocalClient()` for the default daemon. On Linux and macOS it discovers the Unix socket. On Windows it uses the daemon's named pipe. For a different daemon instance, pass the path reported by `sbx daemon status` to `sandbox.WithSocketPath`.

```go
client, err := sandbox.NewLocalClient()
if err != nil {
    return err
}
```

{{< /tab >}}
{{< tab name="curl" >}}

On Linux or macOS, set the Unix socket path from the running daemon:

```bash
SANDBOX_SOCKET=$(sbx daemon status --json | jq -er '.socket | select(type == "string" and length > 0)') &&
  export SANDBOX_SOCKET
```

Pass the socket directly to curl:

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" http://localhost/v0/features
```

The socket also selects local mode for the downloadable examples that support it.

{{< /tab >}}
{{< /tabs >}}

## Cloud

Set up credentials using [Authentication](/ai/sandboxes-api/authentication/). Resource IDs are specific to their deployment. Use a Cloud sandbox ID for a Cloud request.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

Use `sandbox.NewCloudClient` with the credentials from [Authentication](/ai/sandboxes-api/authentication/).

{{< /tab >}}
{{< tab name="curl" >}}

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  https://public-api.docker.com/v0/features
```

For downloadable examples, unset `SANDBOX_SOCKET` to select Cloud.

{{< /tab >}}
{{< /tabs >}}

## Check support

See [Cloud versus local API support](cloud-vs-local.md) for differences between the targets. Check [deployment features](guides/operations.md#check-what-your-deployment-serves) for the actions your target and daemon version support.
