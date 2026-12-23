---
title: Local and cloud sandboxes
description: Choose where to run a Docker Sandbox based on the files, tools, and compute your agent needs.
keywords: docker sandboxes, local sandbox, cloud sandbox, workspace, compute
weight: 10
aliases:
  - /ai/sandboxes/cloud/local-vs-cloud/
---

A local sandbox runs on your computer. A cloud sandbox runs on
Docker-managed infrastructure and can keep working when your computer is
offline. The CLI works in both environments. The web console can open
cloud sandboxes, including ones you created with the CLI.

## Choose where to run

A local sandbox can [share a directory](workspaces.md) with your computer,
so changes the agent makes appear in your editor. You can also share supported hardware such as a GPU or a USB
device. Docker doesn't meter compute on your machine.

A cloud sandbox has its own filesystem. Clone your repository there or copy
in the files you want the agent to work on.

| Resource | Local | Cloud |
| --- | --- | --- |
| Compute | Uses your machine's CPU and memory | Uses a [cloud compute size and platform](/manuals/sandboxes-cli/cloud/usage.md#choose-resources-and-platform) available to your account |
| Published services | Accessible through a port on your host | Accessible through a public HTTPS URL |
| [Managed secrets](credentials/storage.md) | The CLI reads from the local secret store | The CLI reads from the cloud secret store. The web console has its own saved secrets. |
| [Outbound network access](network-access.md) | Starts with the rules on your machine | Uses the cloud account and sandbox policies |
| [Model Context Protocol (MCP) tools](mcp-tools.md) | Use servers registered on your machine | Select servers at launch in the CLI or web console |

If you already have a local CLI workflow, see [Adapt a local launch](/manuals/sandboxes-cli/cloud/usage.md#adapt-a-local-launch)
for the options to change when running it in the cloud.

## Choose cloud compute

Choose a size that has enough CPU and memory for your workload. On both
sbx flex and sbx +, pay-as-you-go sizes are billed by size and runtime.
With sbx +, you can also select the included type for one sandbox per
account at no extra compute charge. If your kit needs more resources,
choose a larger size. See [Sandbox compute](/manuals/subscription-billing/plans/docker-sandboxes.md#sandbox-compute).

With the [CLI](/manuals/sandboxes-cli/cloud/lifetimes.md), the included sandbox
starts without a deadline and pay-as-you-go sandboxes default to one hour.
The [web console](/manuals/sandboxes-web/sandboxes.md#choose-a-lifetime)
defaults to one hour for all sizes. You can choose a different
[lifetime](lifecycle.md#sandbox-lifetimes) when you create the sandbox.

To use Docker AI Models on included compute, [launch from the web console](get-started.md#use-your-included-sandbox).
For available sizes and kit restrictions in the CLI, see
[Choose resources and platform](/manuals/sandboxes-cli/cloud/usage.md#choose-resources-and-platform).

## Continue work in another environment

Starting a sandbox from the same kit gives you a fresh environment. To keep
the tools you've installed and the files saved inside an existing sandbox,
[move its filesystem between local and cloud](local-handoff.md).

To leave work and return to the same sandbox, see [Sandbox lifecycle](lifecycle.md).
