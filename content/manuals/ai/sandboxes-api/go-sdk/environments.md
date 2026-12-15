---
title: Kits and environments
linkTitle: Kits and environments
description: Select and preview a sandbox workload and its compute configuration.
keywords: Docker Sandboxes, kits, workloads, configuration
weight: 20
aliases:
  - /ai/sandboxes-api/guides/environments/
  - /ai/sandboxes-api/go-sdk/guides/environments/
---

A kit defines what runs in a sandbox, including the image, startup commands,
and any credentials or volumes it expects. A workload kit supplies the main
environment. Add mixins for extra tools or settings. If you leave kits
unspecified, the sandbox starts with the default shell environment for your
deployment.

## Preview a composition

Before creating the sandbox, resolve the kits to see what they declare
together. The example combines the Claude workload kit with the GitHub CLI
mixin and prints the resulting capabilities and warnings.

```go
spec := sandbox.NewSpec(
    sandbox.WithSpecKit("sbx/claude"),
    sandbox.WithSpecKit("sbx/github-cli"),
)
preview, err := client.Kits.Resolve(ctx, spec)
if err != nil {
    return err
}
fmt.Println(preview.Capabilities, preview.Warnings)
```

To create a sandbox with the same kits, call `client.Sandboxes.Create(ctx, spec)`.
Set kit arguments with `WithSpecKitArgs` and supply credentials through
[secrets](secrets.md). The sandbox's `KitCommands` method gives you the
commands the kit declares, such as its entrypoint or interactive command.

## Choose environment and compute

| Intent | Go option |
| --- | --- |
| Pass workload configuration | `WithSpecEnvironment` |
| Choose compute | `WithSpecSize`, or `WithSpecCPUs` and `WithSpecMemoryMiB` |
| Set a sandbox lifetime | `WithSpecTimeout` |
| Add labels for application metadata | `WithSpecLabels` |

Check [deployment features](operations.md#check-what-your-deployment-serves)
for the options and limits that apply. Use secrets for credentials that
need to stay private from readers of the sandbox configuration.
