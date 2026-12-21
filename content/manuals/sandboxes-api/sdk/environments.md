---
title: Kits and environments
linkTitle: Kits and environments
description: Preview a kit, run an agent, and choose compute resources and timeout behavior for a sandbox.
keywords: Docker Sandboxes, kits, workloads, configuration
weight: 20
aliases:
  - /sandboxes-api/go-sdk/environments/
  - /ai/sandboxes-api/go-sdk/environments/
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

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

To use the same kits, call `client.Sandboxes.Create(ctx, spec)`.
Set kit arguments with `WithSpecKitArgs`.

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const spec = { kits: ["sbx/claude", "sbx/github-cli"] };
const preview = await client.kits.resolve(spec);
console.log(preview.capabilities, preview.warnings);
```

To use the same kits, call `await client.sandboxes.create(spec)`.
To pass arguments, replace a kit string with an object that has `ref`
and `args` properties.

{{< /tab >}}
{{< /tabs >}}

Supply credentials through [secrets](secrets.md).

## Run an agent

Agent kits can declare commands for starting and resuming sessions. You can
send a prompt without knowing the agent's command-line flags.

Start with a running sandbox that uses an agent kit such as `sbx/claude`.
Make sure the agent has the [credentials](secrets.md) it needs to access
its model. This example asks the agent to inspect the sandbox and prints
its reply.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

```go
commands, err := box.KitCommands(ctx)
if err != nil {
    return err
}
cmd := commands.Session.Prompt("Which version of Git is installed?")
answer, err := cmd.Output(ctx)
if err != nil {
    return err
}
fmt.Print(string(answer))
```

To return to a conversation, use `commands.Session.Continue()` for the
latest session or `commands.Session.Resume(sessionID)` for a specific one.
Get the available IDs with `commands.Session.List(ctx)`. Call `Output(ctx)`
on the [command](processes.md) that `Continue` or `Resume` returns to run it
and read the reply.

The kit determines which commands are available. If you run a command the
kit doesn't declare, the error matches `sandbox.ErrNotDeclared`.

{{< /tab >}}
{{< tab name="TypeScript" >}}

```typescript
const commands = await sandbox.kitCommands();
const command = commands.session.prompt("Which version of Git is installed?");
process.stdout.write(await command.output());
```

Use `await commands.session.list()` to list session IDs.
Call `commands.session.continue()` for the latest session or
`commands.session.resume(sessionId)` for a specific one. Call `await command.output()`
on the returned command to run it and read the reply.

If the kit doesn't declare the command, the SDK throws `NotDeclaredError`.

{{< /tab >}}
{{< /tabs >}}

## Choose environment and compute

| Intent | Go option | TypeScript create option |
| --- | --- | --- |
| Pass workload configuration | `WithSpecEnvironment` | `environment` |
| Choose compute | `WithSpecSize`, or `WithSpecCPUs` and `WithSpecMemoryMiB` | `size`, or `resources.cpus` and `resources.memoryMib` |
| Set a Cloud sandbox lifetime | `WithSpecTimeout` | `timeoutSeconds` |
| Choose what happens at the Cloud deadline | `WithSpecOnTimeout` | `onTimeout` |
| Add [labels in Cloud](lifecycle.md#ids-names-and-labels) | `WithSpecLabels` | `labels` |

In Cloud, a preset sets both CPU and memory. Omit individual CPU and memory
requests when you use a preset. Available sizes depend on your account.

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

Choose a preset from `sandbox.SizeMicro` through `sandbox.SizeXXL`.
For example, `sandbox.WithSpecSize(sandbox.SizeSmall)` allocates 2 CPUs and
4 GiB of memory.

{{< /tab >}}
{{< tab name="TypeScript" >}}

Import `Size` from `@docker/sandbox-sdk`. Choose a preset from `Size.micro`
through `Size.xxl`. For example, `await client.sandboxes.create({ size: Size.small })`
allocates 2 CPUs and 4 GiB of memory.

{{< /tab >}}
{{< /tabs >}}

## Choose what happens at the deadline

Set the timeout and action together to control how long a Cloud sandbox runs
and whether it stops, restarts, or gets deleted. See
[Set a timeout](lifecycle.md#set-a-timeout) for defaults and examples.
