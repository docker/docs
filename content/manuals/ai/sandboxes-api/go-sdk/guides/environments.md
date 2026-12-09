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

Use a kit reference available to your deployment as `KIT_REF`. Resolve the composition before creating the sandbox when you need to inspect declared commands, bindings, or warnings.

```go
spec := sandbox.NewSpec(sandbox.WithKit(os.Getenv("KIT_REF")))
preview, err := client.Kits.Resolve(ctx, spec)
if err != nil {
    return err
}
fmt.Println(preview.Capabilities, preview.Warnings)
```

Pass `spec` to `client.Sandboxes.Create` with the environment or resource options you need. Use `WithKitArgs` to set kit arguments and [Secrets](secrets.md) for credentials. When you need the workload's declared entrypoint or interactive command, the SDK exposes them through `KitCommands`.

## Choose environment and compute

| Intent | Go option |
| --- | --- |
| Pass workload configuration | `WithEnvironment` |
| Choose compute | `WithSize`, or `WithCPUs` and `WithMemoryMiB` |
| Set a sandbox lifetime | `WithTimeout` |
| Add labels for application metadata | `WithLabels` |

Check supported inputs and limits in [deployment features](operations.md#check-what-your-deployment-serves). Keep secrets out of ordinary environment configuration and kit arguments when those values would be visible to readers of the resource.
