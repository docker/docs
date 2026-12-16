---
title: Kits and environments
linkTitle: Kits and environments
description: Preview a kit, run an agent, and choose compute resources and timeout behavior for a sandbox.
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
[secrets](secrets.md).

## Run an agent

Agent kits can declare commands for starting and resuming sessions. With
`box.KitCommands(ctx)`, you can send a prompt without having to know the
agent's command-line flags.

Start with a running sandbox that uses an agent kit such as `sbx/claude`.
Make sure the agent has the [credentials](secrets.md) it needs to access
its model. This example asks the agent to inspect the sandbox and prints
its reply.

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

## Choose environment and compute

| Intent | Go option |
| --- | --- |
| Pass workload configuration | `WithSpecEnvironment` |
| Choose compute | `WithSpecSize`, or `WithSpecCPUs` and `WithSpecMemoryMiB` |
| Set a Cloud sandbox lifetime | `WithSpecTimeout` |
| Choose what happens at the Cloud deadline | `WithSpecOnTimeout` |
| Add labels for application metadata | `WithSpecLabels` |

In Cloud, choose a preset from `sandbox.SizeMicro` through `sandbox.SizeXXL`.
For example, `sandbox.WithSpecSize(sandbox.SizeSmall)` allocates 2 CPUs and
4 GiB of memory. A preset sets both values, so omit `WithSpecCPUs` and
`WithSpecMemoryMiB` when you use one. Available sizes depend on your account.

## Choose what happens at the deadline

In Cloud, `WithSpecTimeout` sets how long the sandbox can run from creation.
By default, the deployment chooses what happens when that time runs out.
If the [deployment features](operations.md#check-what-your-deployment-serves)
list `on_timeout` as an input to `sandbox.create`, you can choose the action
when you create the sandbox.

| Action | What happens |
| --- | --- |
| `sandbox.OnTimeoutStop` | Stop the sandbox so you can start it again later. |
| `sandbox.OnTimeoutDelete` | Delete the sandbox and its files. Keep data you need in a [managed volume](volumes.md). |
| `sandbox.OnTimeoutRestart` | Restart the sandbox. This action requires account permission. |

You can [reset the deadline in Cloud](lifecycle.md#stop-restart-or-delete).
The action stays the same for the lifetime of the sandbox.
