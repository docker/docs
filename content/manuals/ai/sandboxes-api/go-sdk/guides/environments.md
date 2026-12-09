---
title: Kits and environments
linkTitle: Kits and environments
description: Select and preview a sandbox workload and its compute configuration.
keywords: Docker Sandboxes, kits, workloads, configuration
weight: 20
aliases:
  - /ai/sandboxes-api/guides/environments/
---

A kit describes what a workload runs with, including its image, startup commands, and the credentials or volume paths it expects. A workload kit supplies the primary environment. Mixins add configuration or capabilities to it. Leave kits unspecified to use the deployment's default shell environment.

## Preview a composition

Resolve the composition before creating the sandbox to inspect its declared commands, bindings, or warnings. This example previews the Claude workload kit with the GitHub CLI mixin.

```go
spec := sandbox.NewSpec(
    sandbox.WithKit("sbx/claude"),
    sandbox.WithKit("sbx/github-cli"),
)
preview, err := sandbox.ResolveKits(ctx, spec)
if err != nil {
    return err
}
fmt.Println(preview.Capabilities, preview.Warnings)
```

Pass `spec` to `sandbox.CreateSandbox` with the environment or resource options you need. Use `WithKitArgs` to set kit arguments and [Secrets](secrets.md) for credentials. When you need the workload's declared entrypoint or interactive command, the SDK exposes them through `KitCommands`.

## Choose environment and compute

| Intent | Go option |
| --- | --- |
| Pass workload configuration | `WithEnvironment` |
| Choose compute | `WithSize`, or `WithCPUs` and `WithMemoryMiB` |
| Set a sandbox lifetime | `WithTimeout` |
| Add labels for application metadata | `WithLabels` |

Check supported inputs and limits in [deployment features](operations.md#check-what-your-deployment-serves). Keep secrets out of ordinary environment configuration and kit arguments when those values would be visible to readers of the resource.
