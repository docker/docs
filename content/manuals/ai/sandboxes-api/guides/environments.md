---
title: Kits and environments
linkTitle: Kits and environments
description: Select and preview a sandbox workload and its compute configuration.
keywords: Docker Sandboxes, kits, workloads, configuration
weight: 20
---

A kit describes what a workload runs with, including its image, startup commands, and the credentials or volume paths it expects. A workload kit supplies the primary environment. Mixins add configuration or capabilities to it. Leave kits unspecified to use the deployment's default shell environment.

## Preview a composition

Use a kit reference available to your deployment as `KIT_REF`. Resolve the composition before creating the sandbox when you need to inspect declared commands, bindings, or warnings.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
spec := sandbox.NewSpec(sandbox.WithKit(os.Getenv("KIT_REF")))
preview, err := client.Kits.Resolve(ctx, spec)
if err != nil {
    return err
}
fmt.Println(preview.Capabilities, preview.Warnings)
```

Pass `spec` to `client.Sandboxes.Create` with the environment or resource options you need. Use `WithKitArgs` to set kit arguments and [Secrets](secrets.md) for credentials. When you need the workload's declared entrypoint or interactive command, the SDK exposes them through `KitCommands`.

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
jq -n --arg ref "$KIT_REF" '{kits:[{ref:$ref}]}' |
  curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
    --header 'Content-Type: application/json' --data-binary @- \
    "http://localhost/v0/kits/resolve" | jq .
```

**Cloud**

```bash
jq -n --arg ref "$KIT_REF" '{kits:[{ref:$ref}]}' |
  curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- \
    "https://public-api.docker.com/v0/kits/resolve" | jq .
```

Use the same `kits` array in a [create request](lifecycle.md#create-and-find-a-sandbox). Supply any required bindings at creation.

{{< /tab >}}
{{< /tabs >}}

## Choose environment and compute

| Intent | HTTP create field | Go option |
| --- | --- | --- |
| Pass workload configuration | `environment` | `WithEnvironment` |
| Choose compute | `resources` | `WithSize`, or `WithCPUs` and `WithMemoryMiB` |
| Set a sandbox lifetime | `timeout_seconds` | `WithTimeout` |
| Add labels for application metadata | `labels` | `WithLabels` |

Check supported inputs and limits in [deployment features](operations.md#check-what-your-deployment-serves). Keep secrets out of ordinary environment configuration and kit arguments when those values would be visible to readers of the resource.

## HTTP operation reference

- [Resolve kits and preview their composition](/reference/api/sandboxes/latest/operations/resolveKits/)
