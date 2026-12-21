---
title: Docker Sandboxes SDK
linkTitle: SDK
description: Install the Go or TypeScript SDK and find examples for working with Docker Sandboxes.
keywords: Docker Sandboxes, Go SDK, TypeScript SDK, module, API reference
weight: 10
aliases:
  - /sandboxes-api/go-sdk/
  - /ai/sandboxes-api/go-sdk/
  - /ai/sandboxes-api/guides/
  - /ai/sandboxes-api/go-sdk/guides/
---

Use the Go or TypeScript SDK to run commands and manage sandboxes locally
or in Docker Cloud. [Run your first command](get-started.md) to try it locally.

<span id="install-the-go-sdk"></span>

## Install the SDK

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

The SDK requires Go 1.27.0 or later. Run this command from your module directory.

```console
$ go get github.com/docker/sandbox-sdk/go
```

See the [Go SDK README](https://github.com/docker/sandbox-sdk/tree/main/go#readme)
and [Go example programs](https://github.com/docker/sandbox-sdk-samples).

{{< /tab >}}
{{< tab name="TypeScript" >}}

The [TypeScript SDK](https://www.npmjs.com/package/@docker/sandbox-sdk)
requires Node.js 20 or later and uses ES modules. Run this command in your
project directory.

```console
$ npm install @docker/sandbox-sdk
```

{{< /tab >}}
{{< /tabs >}}

## Use the examples

The [quickstart](get-started.md) is a complete program. The other examples
assume you have a [local or Cloud client](../connect.md) named `client`.
If you have a sandbox ID, use the same client to get a handle to the sandbox.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Import `github.com/docker/sandbox-sdk/go` as `sandbox` and pass a context
such as `context.Background()` as `ctx`. The examples call the handle `box`.

```go
box, err := client.Sandboxes.Get(ctx, id)
if err != nil {
    return err
}
```

{{< /tab >}}
{{< tab name="TypeScript" >}}

The examples use top-level `await` in an ES module and call the handle
`sandbox`. Replace `sandboxId` with the ID of your sandbox.

```typescript
const sandbox = await client.sandboxes.get(sandboxId);
```

{{< /tab >}}
{{< /tabs >}}

## SDK topics

- [Create, find, stop, and delete sandboxes](lifecycle.md)
- [Choose kits, run an agent, and set compute resources](environments.md)
- [Run commands and collect output](processes.md)
- [Mount volumes and local directories](volumes.md)
- [Publish a TCP port](connectivity.md)
- [Manage secrets](secrets.md)
- [Check deployment features and wait for operations](operations.md)
- [Troubleshoot SDK errors](../troubleshooting.md)

For file transfers, snapshots, and scheduling, see the
[HTTP API reference](/reference/api/sandboxes/latest/).
