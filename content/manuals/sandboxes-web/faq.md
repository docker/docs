---
title: Docker Sandboxes web console FAQ
linkTitle: FAQ
description: Find answers about the web console launcher, kit availability, network policies, and cloud data retention.
keywords: docker sandboxes, faq, agents, kits, launcher, policies, logs, telemetry, snapshots, data retention
weight: 80
aliases:
  - /agentic-platform/faq/
schema:
  type: FAQPage
---

For plans, account access, and team use, see the
[Docker Sandboxes FAQ](/manuals/sandboxes/faq.md).

{{% question title="Can I use private kits?" %}}

You can run private Docker Hub kits using the Docker Sandboxes CLI. Launching
a kit from the console requires both the kit and its base image to be public.
The **Kits** page provides the CLI command to copy.

To access private GitHub repositories from inside a sandbox, use a
[GitHub credential](secrets.md#github-credential).

{{% /question %}}

{{% question title="Why are these network policies selected in the launcher?" %}}

The launcher remembers the policies you selected for your last launch in
this browser. When there are no saved selections, it selects your account's
**Always applied** policies. You can change optional selections before
launching. To change a required selection, update the policy on the
[Policies page](policies.md).

Your kit can also grant network access. See [Outbound network access](/manuals/sandboxes/network-access.md)
for how the rules work together. If a service requires a credential,
[select its secret](secrets.md) when you launch.

{{% /question %}}

{{% question title="How long does the cloud service retain logs and telemetry?" %}}

Service logs are kept for 31 days and raw telemetry for 12 months.

{{% /question %}}

{{% question title="How long is a paused sandbox snapshot kept?" %}}

The snapshot saved when you pause a cloud sandbox is deleted after seven
days of non-use. Before leaving work you need to keep, [copy your files
out of the sandbox](sandboxes.md#source-code-and-files).

{{% /question %}}
