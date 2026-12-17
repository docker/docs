---
title: Models and inference
description: Choose a model provider for your sandbox and learn how the Docker AI Models inference gateway connects your agent to open-weight models.
keywords: docker sandboxes, docker ai models, inference gateway, agents, cloud, local
weight: 5
---

A coding agent such as Claude Code runs commands and edits files in your
sandbox. To decide what to do next, the agent sends a request to a model.
The process of generating a response is called *inference*.

You can use the same agent with different models. For example, Claude Code
can connect to Anthropic or use an open-weight model from Docker AI Models.
With Docker AI Models, the model runs remotely even when the sandbox runs
on your computer.

## Choose a model provider

Use Docker AI Models if you want to run Claude Code, Codex, Hermes, or OpenCode
with a model from the [Docker catalog](#available-models). Local and cloud
sandboxes draw from the same prepaid inference balance. You can
[add funds](/manuals/subscription-billing/plans/docker-sandboxes.md#add-funds) on [either plan](/manuals/sandboxes-web/signup.md#choose-a-plan). With sbx +,
your monthly allowance goes into that balance once your payment clears.

Bring your own provider to use its models with your existing account. The
provider bills you for inference. If you use an API key, [save it as a
service secret](credentials/_index.md#choose-a-secret-for-an-api) for the
provider. For example, Claude Code can use an Anthropic API key in both
local and cloud sandboxes. Some agents also support subscription sign-in,
such as signing in to Claude Code with a Claude subscription locally.

Choose your provider when you create the sandbox
[from the CLI](/manuals/sandboxes-cli/start.md) or
[in the web console](/manuals/sandboxes-web/start.md). If you start with
Docker AI Models, you can switch between catalog models during a session.
To switch to your own provider, create a sandbox with that provider.

For local sandboxes, the CLI also supports
[local models and custom endpoints](/manuals/sandboxes-cli/configuration/models.md)
for selected agents through the experimental `--model` option.

## How the inference gateway works

With Docker AI Models, the agent sends its model requests to Docker's inference
gateway. The gateway routes each request to the model you selected and
returns the response to the agent.

The [sandbox proxy](credentials/injection.md) authenticates requests to the
gateway with your Docker account. Your Docker credential stays outside the sandbox.

## Available models

Before you launch a sandbox, you can browse the Docker AI Models catalog
in the [web console's model selector](/manuals/sandboxes-web/start.md#launch-with-docker-ai-models).
In a running sandbox, open your agent's model selector to see the available
models. For example, enter `/models` in OpenCode.

## If model requests fail

Check which model provider you chose when you created the sandbox.

- With Docker AI Models, [check the inference balance](/manuals/subscription-billing/plans/docker-sandboxes.md#check-your-balance-and-bill)
  for the Docker account you're using. Model requests stop when the balance
  runs out. You can [add funds](/manuals/subscription-billing/plans/docker-sandboxes.md#add-funds) on either plan.
- With your own provider, check the credential for that provider. If you
  use an API key, make sure you saved it in the [secret store](credentials/storage.md)
  for the environment and interface you launched from. If you use a
  subscription, check the sign-in instructions for your agent.

If the agent asks for a provider key when you expected Docker AI Models,
check the [CLI launch options](/manuals/sandboxes-cli/troubleshooting.md#agent-authentication-failure)
or the [model selected in the web console](/manuals/sandboxes-web/start.md#launch-with-docker-ai-models).
