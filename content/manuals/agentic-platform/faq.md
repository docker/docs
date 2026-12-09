---
title: Docker Agentic Platform FAQ
linkTitle: FAQ
description: Find answers about Docker Agentic Platform sandboxes, access, credentials, billing, and data retention.
keywords: docker agentic platform, faq, sandboxes, agents, docker sandboxes, usage, billing, inference, logs, telemetry, snapshots, data retention
weight: 80
aliases:
  - /agentic-platform/concepts/local-cloud/
schema:
  type: FAQPage
---

{{% question title="What can I run in Docker Agentic Platform?" %}}

You can run agents such as Claude Code, Codex, and Hermes in isolated cloud
sandboxes with live terminals. Browse [Kits](kits.md) for curated and community
agents, or choose Shell to work without an agent. You can also enter a public
kit reference in the launcher.

{{% /question %}}

{{% question title="Can I use private kits?" %}}

You can run private Docker Hub kits using the Docker Sandboxes CLI. Launching
a kit from the Console requires both the kit and its base image to be public.
The **Kits** page provides the CLI command to copy.

To access private GitHub repositories from inside a sandbox, use a
[GitHub credential](secrets.md#github-credential).

{{% /question %}}

{{% question title="How does Docker Agentic Platform differ from Docker Sandboxes?" %}}

Docker Agentic Platform runs sandboxes on Docker-managed cloud infrastructure
through a web Console. The `sbx` CLI runs local sandboxes on your development
machine and cloud sandboxes with `sbx --cloud`. The Console and CLI have
different workflows and secret names. See
[Cloud sandboxes](/manuals/ai/sandboxes/cloud/_index.md) for the CLI experience.

{{% /question %}}

{{% question title="Can I move a sandbox between my machine and Docker Agentic Platform?" %}}

The `sbx move` command copies a sandbox filesystem between local and cloud
environments. It does not transfer running processes, host bind mounts, or
managed secrets, and it leaves the source sandbox in place. See
[Move a sandbox](/manuals/ai/sandboxes/cloud/move.md) for the CLI workflow and
its limitations.

{{% /question %}}

{{% question title="Can teammates see my sandboxes?" %}}

Each member sees and manages their own sandboxes within the selected
organization. Other members can't browse them, and personal sandboxes remain
separate.

Administrators can centrally manage network access with
[organization governance](/manuals/ai/governance/organization/_index.md).
To give members access to the platform, see
[Set up access for members](signup.md#set-up-access-for-members).

{{% /question %}}

{{% question title="How does a sandbox access external services?" %}}

Network policies control which destinations a sandbox can reach. Choose
policies that cover the services your task needs. Your kit can supply rules
of its own, and your organization can restrict access centrally. See
[Network policies](policies.md) for presets, custom rules, and how policies
combine.

For services that need authentication, save your credentials under
[Secrets](secrets.md). The sandbox proxy adds them to matching requests without
exposing their values to the agent.

{{% /question %}}

{{% question title="How are sandbox usage and model inference billed?" %}}

Docker bills you for sandbox compute. Your model provider bills inference
to the account associated with your API key.

For compute pricing, usage, and subscription details, see
[Docker Agentic Platform plans](/manuals/subscription-billing/plans/docker-agentic-platform.md).

{{% /question %}}

{{% question title="How long are logs, telemetry, and snapshots retained?" %}}

Service logs are kept for 31 days and raw telemetry for 12 months.

All snapshots, including the most recent snapshot created when you pause a
sandbox, are automatically deleted after seven days of non-use.

{{% /question %}}
