---
title: Launch a coding agent in the web console
linkTitle: Launch an agent
weight: 8
description: Choose an agent, model provider, network policy, and compute size for a cloud sandbox in your browser.
keywords: docker sandboxes, agents, cloud, web console, inference
---

You can run a coding agent in a cloud sandbox from your browser. Sign in
with an individual Docker account that has a [Docker Sandboxes plan](signup.md#choose-a-plan).
If you prefer to work without an agent, [start a shell](guides/sample-project.md#use-a-shell).

## Choose an agent and model provider

In the [Docker Sandboxes web console](https://sandboxes.docker.com/),
select **+ New sandbox**. Choose a [kit](kits.md) for the agent you want
to run. The kit supplies the agent and its tools. Choose Docker AI Models
or connect your own provider.

### Launch with Docker AI Models

Choose Claude Code, Codex, Hermes, or OpenCode. In the model selector,
choose a model under **Docker AI Models** and select **Continue**.

![Model selector showing Docker AI Models, available credits, and API key options for other providers.](/assets/images/docker-models/model-selection.jpg?border=true)

If you're out of inference credits, select **Buy more** to
[add funds](/manuals/subscription-billing/plans/docker-sandboxes.md#add-funds)
before launching. You can switch models in the catalog during a session.
To [change providers](/manuals/sandboxes/models.md#choose-a-model-provider),
create another sandbox.

### Use your own provider

Under **Your API key**, choose a saved key or select **Add key** next to
your provider. You can also manage your keys under
[Secrets](secrets.md#configure-a-secret). Keep API keys out of the agent's
prompt and project files.

## Review access and cost

Before you launch, check the following settings:

- Review the [credentials](secrets.md) selected for the kit. Deselect any
  optional credentials the agent doesn't need.
- Check the [network policies](policies.md#select-policies-for-a-sandbox).
  By default, **Open** permits outbound connections to any host.
  If you plan to review the sample project below, allow access to GitHub.
- Choose a [compute size](sandboxes.md#choose-a-compute-size). With sbx +,
  select **Included** to use your included sandbox. Pay-as-you-go sizes
  incur charges for as long as the sandbox runs, even if you close the tab.
- Check the [timer](sandboxes.md#choose-a-lifetime). The console defaults
  to one hour. Choose **Stop** at timeout to pause the sandbox. A
  [paused snapshot](faq.md#how-long-is-a-paused-sandbox-snapshot-kept)
  expires after seven days of non-use.

Select **Run**. When the sandbox is ready, the agent opens in a terminal.
You can [review a sample project](guides/sample-project.md#give-the-agent-a-task)
or [bring in your own files](sandboxes.md#source-code-and-files).

When you're finished, [pause or delete the sandbox](sandboxes.md#manage-the-lifecycle)
to stop pay-as-you-go compute charges.

If the agent asks for a provider key when you chose Docker AI Models,
check that you selected a model from the Docker catalog at launch. If
requests stop working, [check your model access](/manuals/sandboxes/models.md#if-model-requests-fail).
