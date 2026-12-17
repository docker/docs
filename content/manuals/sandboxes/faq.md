---
title: Docker Sandboxes FAQ
linkTitle: FAQ
description: Answers about commercial use, Docker accounts, cloud plans, and organization governance for Docker Sandboxes.
keywords: docker sandboxes, faq, commercial use, sign in, plans, teams, governance
weight: 110
schema:
  type: FAQPage
  about: sandboxes
---

{{% question title="Is Docker Sandboxes free to use for commercial work?" %}}

The CLI and local sandbox compute are free to use for commercial work.
Cloud compute charges depend on [your plan](/manuals/subscription-billing/plans/docker-sandboxes.md)
and the sandbox size you choose. For inference, you can use your own provider
or pay for [Docker AI Models](models.md) from your prepaid balance.

{{% /question %}}

{{% question title="When do I need to sign in?" %}}

You can create and run local sandboxes without signing in, unless your
organization
[enforces sign-in](/manuals/ai-governance/organization/sign-in-enforcement.md)
on your machine. Sign in with `sbx login` to use features that need a Docker
account:

- Cloud sandboxes. Your account identifies the sandboxes you can open and the
  resources you can use.
- [Docker AI Models](models.md). Model requests draw from your account's
  inference balance.
- Organization governance. For local sandboxes managed by an organization,
  sign-in identifies which governance policies apply to you.

{{% /question %}}

{{% question title="Can I use the same plan in the CLI and the web console?" %}}

Yes. Sign in with the same individual Docker account in both places. You
can open a cloud sandbox in the web console even if you created it with the
CLI. Your inference balance is also shared across local and cloud sandboxes.
See [Local and cloud sandboxes](local-and-cloud.md) for what you can run in
each environment.

{{% /question %}}

{{% question title="Can I resume my cloud sandboxes after downgrading from sbx + to sbx flex?" %}}

You can resume pay-as-you-go sandboxes on sbx flex at the same rates.

If you cancel sbx +, you can use your included sandbox until the end of
the billing period. To resume it after the downgrade, you need to
resubscribe to sbx + before the
[snapshot expires](/manuals/sandboxes-web/faq.md#how-long-is-a-paused-sandbox-snapshot-kept).
If you no longer need the sandbox, you can delete it on sbx flex.

{{% /question %}}

{{% question title="Can my team share a cloud sandbox?" %}}

Cloud sandboxes belong to individual accounts. Each person manages their
own sandboxes, secrets, MCP connections, and network policies. To give
teammates the same tools and configuration in their own sandboxes, you can
share a [kit](kits/_index.md).

{{% /question %}}

{{% question title="Can I enforce sandbox policies across my organization?" %}}

With an organization governance subscription, administrators can manage
network, filesystem, and MCP policies for licensed members' local sandboxes.
See [Organization governance](/manuals/ai-governance/organization/_index.md)
for sign-in enforcement, policy configuration, and auditing. Cloud sandboxes
have [separate network policies](network-access.md).

{{% /question %}}
