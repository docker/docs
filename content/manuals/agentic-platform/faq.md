---
title: Docker Agentic Platform FAQ
linkTitle: FAQ
description: Find answers about Docker Agentic Platform sandboxes, access, credentials, billing, and data retention.
keywords: docker agentic platform, faq, sandboxes, agents, docker sandboxes, usage, billing, inference, logs, telemetry, snapshots, data retention
weight: 80
aliases:
  - /agentic-platform/concepts/local-cloud/
---

## What can I run in Docker Agentic Platform?

You can run agents such as Claude Code, Codex, and Hermes in isolated cloud
sandboxes with live terminals. Browse [Kits](kits.md) for curated and community
agents, or choose Shell to work without an agent. You can also enter a public
kit reference in the launcher.

## Can I use private kits?

You can run private Docker Hub kits using the Docker Sandboxes CLI. Launching
a kit from the Console requires both the kit and its base image to be public.
The **Kits** page provides the CLI command to copy.

To access private GitHub repositories from inside a sandbox, use a
[GitHub credential](secrets.md#github-credential).

## How does Docker Agentic Platform differ from Docker Sandboxes?

Docker Agentic Platform runs sandboxes on Docker-managed cloud infrastructure
through a web Console. The `sbx` CLI runs local sandboxes on your development
machine and cloud sandboxes with `sbx --cloud`. The Console and CLI have
different workflows and secret names. See
[Cloud sandboxes](/manuals/ai/sandboxes/cloud/_index.md) for the CLI experience.

## Can I move a sandbox between my machine and Docker Agentic Platform?

The `sbx move` command copies a sandbox filesystem between local and cloud
environments. It does not transfer running processes, host bind mounts, or
managed secrets, and it leaves the source sandbox in place. See
[Move a sandbox](/manuals/ai/sandboxes/cloud/move.md) for the CLI workflow and
its limitations.

## Can I share sandboxes and configuration with a team?

You can use Docker Agentic Platform through a Docker organization enabled by Docker Sales.
Within the selected organization, you see and manage your own sandboxes;
you can't browse other members' sandboxes. Personal and organization
sandboxes are separate. See [Organization access](signup.md#use-an-organization-account).

Administrators can centrally manage network access with
[organization governance](/manuals/ai/governance/organization/_index.md).

## How does a sandbox access external services?

In a personal account, the **Open** policy permits access to any host and
**Balanced** permits a curated set of hosts and services. Kit rules also
apply, and deny rules take precedence over allow rules.

For governed organization members, organization network policy sets the limit.
The kit's policies and the policies you select can only narrow that access.
See [Network policies](policies.md) for policy selection and precedence.

For services that need authentication, save your credentials under
[Secrets](secrets.md). The sandbox proxy adds them to matching requests without
exposing their values to the agent.

## How are sandbox usage and model inference billed?

With a personal subscription, you pay for compute by the second while your
sandbox runs. The Console also shows the equivalent hourly rate.
Organization billing follows your agreement with Docker; the Console hides
billing and compute prices in organization accounts.

Your model provider bills inference separately, under the account associated
with your API key. See [Docker Billing](/subscription-billing/) for account,
usage, and payment information.

## How long are logs, telemetry, and snapshots retained?

Service logs are kept for 31 days and raw telemetry for 12 months.

All snapshots, including the most recent snapshot created when you pause a
sandbox, are automatically deleted after seven days of non-use.
