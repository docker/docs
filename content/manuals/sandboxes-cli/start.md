---
title: Launch a coding agent with the CLI
linkTitle: Launch an agent
weight: 15
description: Launch a local or cloud sandbox and choose how your agent accesses models.
keywords: docker sandboxes, agents, cloud, local
---

[Install the CLI](install.md). To use Docker AI Models or run a cloud sandbox,
sign in with `sbx login`. For a cloud sandbox, use a Docker account with a
[cloud sandbox subscription](cloud/_index.md#prerequisites). To run a shell,
see [Shell sandboxes](agents/shell.md).

## Choose a model source

These examples use Claude Code. Choose an unused sandbox name so the CLI
creates a sandbox with the settings you select.

For local runs, open a directory you're comfortable sharing. The agent
can read, edit, and delete files in that [workspace](/manuals/sandboxes/workspaces.md).
If prompted for a network policy, choose [Balanced](/manuals/sandboxes/network-access.md#starting-policies)
to permit common development services.

The cloud examples use [pay-as-you-go compute](cloud/usage.md#choose-resources-and-platform)
on either plan. To use Docker AI Models with the sandbox included in sbx +,
[launch from the web console](/manuals/sandboxes/get-started.md#use-your-included-sandbox).

### Use Docker inference

Sign in with the Docker account that has your
[prepaid inference balance](/manuals/subscription-billing/plans/docker-sandboxes.md#check-your-balance-and-bill) and add
`docker/inference` when you create the sandbox. The kit
configures the agent and selects a model.

#### Local sandbox

```console
$ sbx run --name my-sandbox --kit docker/inference claude
```

#### Cloud sandbox

```console
$ sbx --cloud run --name first-cloud --kit docker/inference claude
```

To start a different agent, replace `claude` in either command with
`codex`, `opencode`, or `sbx/hermes-agent`.

Use the agent's model selector to switch to another model in the Docker AI Models catalog.

### Use your own provider

To use Claude Code locally with a supported Claude subscription, start the
sandbox and enter `/login` in the agent:

```console
$ sbx run --name my-sandbox claude
```

To use an Anthropic API key, run `sbx secret set anthropic` before launching
that local sandbox. For a cloud sandbox, set the key in the cloud secret store
and launch with the same target:

```console
$ sbx --cloud secret set anthropic
$ sbx --cloud run --name first-cloud claude
```

For another agent, see its [authentication instructions](agents/_index.md).

## After launch

For a local sandbox, [inspect the workspace and network rules](get-started.md#see-what-the-agent-can-touch).
For a cloud sandbox, [copy in your files](cloud/usage.md#transfer-files) and
[stop the sandbox](cloud/usage.md#stop-or-remove-a-sandbox) when you're
finished. Disconnecting leaves the sandbox running and compute charges continue.
