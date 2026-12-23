---
title: Get started with Docker Sandboxes
linkTitle: Get started
description: Start a coding agent in a local sandbox, choose a model provider, and learn how to run the agent in the cloud.
keywords: docker sandboxes, local, cloud, inference, coding agents
weight: 1
---

Start a coding agent in a local sandbox and work with files on your
computer. You can also launch a separate sandbox in the cloud.

Prefer to work in a browser? [Launch an agent in the web console](/manuals/sandboxes-web/start.md)
to use a cloud sandbox without installing the CLI.

## Start locally

[Install the CLI](/manuals/sandboxes-cli/install.md). To use Docker AI Models
or a cloud sandbox, sign in to Docker:

```console
$ sbx login
```

A local sandbox that uses your own model provider doesn't require sign-in,
unless your organization
[enforces sign-in](/manuals/ai-governance/organization/sign-in-enforcement.md)
on your machine.

In your terminal, open the project directory you want the agent to work in.
The agent can edit files in this directory.

Choose your agent below. You can use [Docker AI Models](models.md) with
[prepaid inference credits](/manuals/subscription-billing/plans/docker-sandboxes.md#add-funds)
or connect your own model provider with an API key or supported subscription.

{{< tabs group="coding-agent" >}}
{{< tab name="Claude Code" >}}

To use Docker AI Models, add the `docker/inference` [kit](kits/_index.md):

```console
$ sbx run --name first-local --kit docker/inference claude
```

To use an Anthropic API key, [save the key as a secret](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret)
at the prompt, then start Claude Code:

```console
$ sbx secret set anthropic
$ sbx run --name first-local claude
```

If you use a Claude subscription, run `sbx run --name first-local claude`
and enter `/login` at the Claude Code prompt.

{{< /tab >}}
{{< tab name="Codex" >}}

To use Docker AI Models, add the `docker/inference` [kit](kits/_index.md):

```console
$ sbx run --name first-local --kit docker/inference codex
```

To use an OpenAI API key, [save the key as a secret](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret)
at the prompt, then start Codex:

```console
$ sbx secret set openai
$ sbx run --name first-local codex
```

To use a ChatGPT subscription, run `sbx secret set openai --oauth`
in place of the API key command, then start Codex.

{{< /tab >}}
{{< tab name="OpenCode" >}}

To use Docker AI Models, add the `docker/inference` [kit](kits/_index.md):

```console
$ sbx run --name first-local --kit docker/inference opencode
```

To use an OpenAI API key, [save the key as a secret](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret)
at the prompt, then start OpenCode:

```console
$ sbx secret set openai
$ sbx run --name first-local opencode
```

OpenCode detects the stored key. Choose OpenAI in the model selector, or
[configure another provider](/manuals/sandboxes-cli/agents/opencode.md#authentication).

{{< /tab >}}
{{< /tabs >}}

If the CLI prompts you for a [network policy](network-access.md#starting-policies),
choose **Balanced** to allow connections to common development services.

When the agent's prompt appears, you're working inside the sandbox. Tools
the agent installs stay there. Edits to your project files appear in your
editor.

### Return to your local sandbox

After you exit the agent, you can reopen the same sandbox from your terminal:

```console
$ sbx run --name first-local
```

When you no longer need the sandbox, run `sbx rm first-local`. This deletes
the sandbox's own files. Changes to your shared project directory remain
on your computer.

## Try a cloud sandbox

A cloud sandbox can keep working while your computer is offline. To start
one, [choose a plan](/manuals/sandboxes-web/signup.md#choose-a-plan) for the
Docker account you use with the CLI. Both sbx flex and sbx + offer
[pay-as-you-go compute](#use-pay-as-you-go-compute). The sbx + plan also
includes one cloud sandbox at no extra compute charge.

### Use your included sandbox

For Docker AI Models, [launch the sandbox in the web console](/manuals/sandboxes-web/start.md).
Choose your agent and model, then select **Included** for the compute size.

To run Claude Code with an Anthropic API key, use `--type included`
with the CLI (`sbx` v0.57.0 or later):

```console
$ sbx --cloud secret set anthropic
$ sbx run --cloud --type included claude
```

The CLI requires [pay-as-you-go compute](#use-pay-as-you-go-compute) to
combine the agent with `--kit docker/inference`. See [which kits you can
run on included compute](/manuals/sandboxes-cli/cloud/usage.md#choose-resources-and-platform).

### Use pay-as-you-go compute

Add `--cloud` to launch a separate sandbox on Docker-managed infrastructure.
[Compute charges depend on size and runtime](/manuals/subscription-billing/plans/docker-sandboxes.md#sandbox-compute).
The examples use the default [one-hour time limit](/manuals/sandboxes-cli/cloud/lifetimes.md#set-a-deadline).

{{< tabs group="coding-agent" >}}
{{< tab name="Claude Code" >}}

To use Docker AI Models:

```console
$ sbx --cloud run --name first-cloud --kit docker/inference claude
```

To use an Anthropic API key, save it in the [cloud secret store](credentials/storage.md)
and start Claude Code:

```console
$ sbx --cloud secret set anthropic
$ sbx --cloud run --name first-cloud claude
```

{{< /tab >}}
{{< tab name="Codex" >}}

To use Docker AI Models:

```console
$ sbx --cloud run --name first-cloud --kit docker/inference codex
```

To use an OpenAI API key, save it in the [cloud secret store](credentials/storage.md)
and start Codex:

```console
$ sbx --cloud secret set openai
$ sbx --cloud run --name first-cloud codex
```

To use a ChatGPT subscription, run `sbx --cloud secret set openai --oauth`
in place of the API key command, then start Codex.

{{< /tab >}}
{{< tab name="OpenCode" >}}

To use Docker AI Models:

```console
$ sbx --cloud run --name first-cloud --kit docker/inference opencode
```

To use an OpenAI API key, save it in the [cloud secret store](credentials/storage.md)
and start OpenCode:

```console
$ sbx --cloud secret set openai
$ sbx --cloud run --name first-cloud opencode
```

Choose OpenAI in the OpenCode model selector.

{{< /tab >}}
{{< /tabs >}}

The cloud sandbox starts without your local project files. Clone your
repository there or [copy files from your computer](/manuals/sandboxes-cli/cloud/usage.md#transfer-files).

Press `Ctrl+\` to disconnect and leave the agent running. To reconnect,
run `sbx --cloud attach first-cloud`.

Compute charges continue while the sandbox runs. [Save your work](lifecycle.md#keep-your-files)
before the deadline, as the sandbox may be deleted when time runs out.

When you're finished, run `sbx --cloud stop first-cloud` and check its status
with
`sbx --cloud ls`. To remove the sandbox, run `sbx --cloud rm first-cloud`.

## Where to go next

- Follow the [Docker Sandboxes learning path](https://docs.docker.com/learn/paths/get-started-with-docker-sandboxes/)
  to explore what an agent can access in a sandbox on your own project.
- Learn [where your files are stored](workspaces.md) and how to keep your changes.
- [Move a sandbox to the cloud](local-handoff.md) to copy installed tools and
  files stored inside the sandbox. The shared project directory stays on
  your computer.
- Compare [local and cloud sandboxes](local-and-cloud.md) to see which files and resources
  your agent can use in each environment.
- Explore [kits](kits/_index.md) to give your agent additional tools or
  package an environment for your team.
