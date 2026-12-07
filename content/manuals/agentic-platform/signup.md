---
title: Set up access to Docker Agentic Platform
linkTitle: Account setup
description: Activate Docker Agentic Platform access for the Console, cloud sandbox CLI, and API or SDKs.
keywords: docker agentic platform, cloud sandboxes, signup, billing, subscription, account access
weight: 5
---

> [!NOTE]
> Docker Agentic Platform is experimental. Features and behavior may change.

To get access to Docker Agentic Platform, [subscribe](#activate-cloud-access)
or [sign in through your organization](#use-an-organization-account).
Organization owners can [set up access for members](#set-up-access-for-members).

## Activate cloud access

A pay-as-you-go subscription provides access to the Console, cloud sandbox
CLI, and API or SDKs. It is attached to your personal Docker account and
billed separately from your Docker subscription.

1. Open the [Docker Agentic Platform Console](https://agentic-platform.docker.com/)
   and sign in with your Docker account.
2. If you don't have an active subscription, the Console takes you to the
   billing page in [Docker Home](https://app.docker.com/). Review the
   pay-as-you-go plan, provide your billing and payment details, and complete
   checkout.

   If you see **Docker Agentic Platform access required** instead of a redirect,
   select **Go to Docker Billing** to subscribe.
3. Return to the Console and [start your first sandbox](get-started.md).

Use the same Docker account for CLI sign-in or API authentication. Set up
agent credentials separately by following the instructions for your interface.
For compute charges and payment details, see [Billing](#billing).

## Use an organization account

If your organization provides access, you don't need an individual subscription.
Sign in to the [Console](https://agentic-platform.docker.com/) with your Docker
ID and select your organization if prompted. To switch accounts, use the
Console user menu. To launch a sandbox, follow [Get started](get-started.md).

You see only the sandboxes you created in the selected account. Your personal
sandboxes remain separate from your organization sandboxes. Organization
accounts don't show **Usage & billing** or compute prices in the Console.

If your organization isn't available, ask an owner to
[check your access](#check-account-access).

The CLI [selects your cloud account automatically](/manuals/ai/sandboxes/cloud/_index.md#cloud-account-selection).

## Set up access for members

If you own a Docker Business organization,
[contact Docker Sales](https://www.docker.com/pricing/contact-sales/) to enable
Docker Agentic Platform for your organization.

After activation, an organization owner can give developers access. Make sure
the developers are [members of your organization](/manuals/accounts/organization/manage/members.md).
Then [create a custom role](/manuals/security/roles-and-permissions/custom-roles/manage.md#create-a-custom-role)
in [Docker Home](https://app.docker.com/) with these permissions:

- **Use Cloud Sandboxes** under **Cloud Sandboxes**
- **View policies** under **AI Governance**

[Assign the role](/manuals/security/roles-and-permissions/custom-roles/manage.md#assign-custom-roles)
to members individually or through a team. Owners already
have both permissions. **View policies** is required to read organization
network policies when creating a sandbox; it doesn't require an
AI Governance license. You don't assign individual Docker Agentic Platform
licenses.

To control members' cloud network access, follow
[Set up governance for cloud sandboxes](/manuals/ai/governance/organization/get-started.md#cloud-sandboxes).
AI Governance licenses determine which members are governed and are separate
from platform access.

After you grant access, members can
[sign in and select the organization](#use-an-organization-account).

## Check account access

If an organization is missing from the Console or a member can't create a
sandbox, an owner should confirm that:

- Docker Agentic Platform is enabled for the organization.
- The user is a member of the organization.
- Their role includes **Use Cloud Sandboxes** and **View policies**.

If the member has access but sandbox creation fails because network access is
blocked, check the [organization network policies](policies.md#organization-sandboxes).

For an individual subscription, confirm that checkout completed and that you're
signed in with the account you used to subscribe. Review the plan in Docker
Home under **Billing** > **Active subscriptions** > **Docker Agentic Platform**.

## Billing

Individual subscriptions use pay-as-you-go compute with no recurring
subscription fee. Your model provider bills inference separately.

For usage, credits, payment details, and cancellation, see
[Docker Agentic Platform plans](/manuals/subscription-billing/plans/docker-agentic-platform.md).
