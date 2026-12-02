---
title: Sign up for Docker Agentic Platform
linkTitle: Sign up
description: Activate Docker Agentic Platform access for the Console, cloud sandbox CLI, and API or SDKs.
keywords: docker agentic platform, cloud sandboxes, signup, billing, subscription, account access
weight: 5
---

> [!NOTE]
> Docker Agentic Platform is experimental. Features and behavior may change.

Use Docker Agentic Platform with a personal pay-as-you-go subscription or
through an organization enabled by Docker Sales.

## Before you begin

For personal access, subscribe using your Docker account. The subscription
provides access to the Console, cloud sandbox CLI, and API or SDKs, and is
billed separately from your Docker subscription. Review the
[billing details](#billing) before subscribing.

If your organization provides access, follow
[Use an organization account](#use-an-organization-account). You don't need a
personal Docker Agentic Platform subscription.

## Activate cloud access

To activate a personal subscription:

1. Open the [Docker Agentic Platform Console](https://agentic-platform.docker.com/)
   and sign in with the Docker account you want to use for cloud sandboxes.
2. If your account doesn't have access, follow the redirect to Docker Billing.
   Review the Docker Agentic Platform pay-as-you-go plan, provide the requested
   billing and payment details, and complete checkout.

   If you see **Docker Agentic Platform access required** instead of a redirect,
   select **Go to Docker Billing** to subscribe.
3. Return to the Console after checkout. If your account already has an active
   subscription, you can skip checkout.

To create a sandbox in the Console, follow [Get started](get-started.md).
Use the same Docker account for CLI sign-in or API authentication that you
used to subscribe.
Agent credentials are configured separately from subscription activation;
follow your interface's instructions to set them up.

## Use an organization account

Organization access requires a Docker Business subscription and is enabled
through [Docker Sales](https://www.docker.com/pricing/contact-sales/). To give
members access, an organization owner must
[create and assign a custom role](/manuals/security/roles-and-permissions/custom-roles/manage.md)
in [Docker Home](https://app.docker.com/) with these permissions:

- **Use Cloud Sandboxes** under **Cloud Sandboxes**
- **View policies** under **AI Governance**

Owners already have these permissions. Access is controlled through roles;
you don't assign individual Docker Agentic Platform licenses.

Sign in to the Console with your Docker ID and select your organization if
prompted. If you have access to multiple accounts, use the Console user menu
to switch between them. Your personal and organization sandboxes are separate,
and you can see only the sandboxes you created in the selected account.

To govern members' network access, configure
[organization governance](/manuals/ai/governance/organization/_index.md).
AI Governance licensing is separate from Docker Agentic Platform access. See
[Network policies](policies.md#organization-sandboxes) for how organization
policies apply to cloud sandboxes.

## Check account access

For organization access, ask an owner to confirm that the organization has
Docker Agentic Platform access and that your role includes both required
permissions. Make sure you selected the intended organization in the Console.

For personal access, confirm that checkout completed and that you're using
the account with the active subscription. You can review the plan in Docker
Home under **Billing** > **Active subscriptions** > **Docker Agentic Platform**.

## Billing

Organization billing follows your agreement with Docker. The Console's
**Usage & billing** page and compute prices are available only in personal
accounts. The following billing details apply to personal subscriptions.

Cloud sandboxes use pay-as-you-go compute with no recurring subscription fee.
Docker meters compute in seconds, based on sandbox runtime and the CPU and
memory configuration. Your model provider bills inference separately.

From the Console user menu, open
[Usage & billing](https://agentic-platform.docker.com/usage) to review runtime
quantities, estimated totals, and available credits. Usage can take up to
48 hours to update. Under **Payment & account**, select **Manage in Docker
Billing** to manage your account and payment details.

Compute credits offset eligible cloud compute usage; they don't cover
model-provider charges.

Billing is monthly, on the day you subscribed. Your invoice reflects usage
accrued during the previous billing period. Stop or delete sandboxes you no
longer need.

For instructions on reviewing your plan, billing dates, and cancellation, see
[Docker Agentic Platform plans](/manuals/subscription-billing/plans/docker-agentic-platform.md).
