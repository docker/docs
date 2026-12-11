---
title: Docker Agentic Platform plans
linkTitle: Docker Agentic Platform
description: >
  Learn about individual and organization access to Docker Agentic Platform,
  including individual pay-as-you-go usage, billing, and cancellation.
keywords:
  docker agentic platform, cloud sandboxes, mcp gateway,
  pay-as-you-go, paygo, metered billing, billing cycle, individual
  subscription, promotional credit, cancel subscription, sandbox
  compute, usage and billing
weight: 20
aliases:
  - /subscription/plans/docker-agentic-platform/
---

[Docker Agentic Platform](https://agentic-platform.docker.com/) runs agent and
tool workloads in isolated sandboxes on Docker-managed cloud infrastructure.
You can subscribe with your individual account or get access through your
organization. For activation instructions, see
[Account setup](/manuals/agentic-platform/signup.md).

## Organization access

Organization access requires a Docker Business subscription and activation
through [Docker Sales](https://www.docker.com/pricing/contact-sales/). Members
don't need an individual subscription to use their organization's access.

The Console doesn't show **Usage & billing** or compute prices when you
select an organization account.

## Individual subscriptions

An individual subscription uses pay-as-you-go billing with no recurring
subscription fee. It also includes access to
[Docker Offload](/manuals/offload/_index.md).

> [!TIP]
> Signups receive a one-time promotional credit toward cloud compute usage.
> To review your balance, see
> [Credits](/manuals/subscription-billing/manage/_index.md#credits).

### Usage

Docker meters compute in seconds, based on sandbox runtime and the CPU and
memory configuration. Compute charges accrue while a sandbox runs. Stopping
or deleting it stops further compute charges. If you restart a stopped
sandbox, compute charges resume.

Your model provider bills inference directly. View those charges in your
account with that provider.

From the Console user menu, open
[Usage & billing](https://agentic-platform.docker.com/usage) to review runtime,
pricing, estimated totals, and available credits. Usage can take up to 48 hours
to update. Compute credits offset eligible cloud compute usage; they don't
cover model-provider charges.

Under **Payment & account**, select **Manage in Docker Billing** to manage
payment details. You can also review usage directly in Docker Home:

1. Sign in to [Docker Home](https://app.docker.com/) and choose your personal
   account.
1. Go to **Billing**, then **Active subscriptions**.
1. Select **Manage** next to **Docker Agentic Platform**.
1. View the estimated totals and usage for the current pay period.

### Billing cycle

Docker Agentic Platform is billed monthly on the day you subscribe.
Your invoice reflects compute usage accrued during the previous period.
For example:

- If you subscribed on September 10, you are billed on October 10.
- Your invoice from October 10 reflects accrued usage from September 10
  through October 9.
- Your invoice can take up to 24 hours after your billing date to
  appear.

Credits are applied to your costs at the end of the billing period.

### Cancel a plan

Canceling Docker Agentic Platform disables subscription renewal at the
start of the next plan period. Docker bills you for usage at the end of
the plan period.

1. Sign in to [Docker Home](https://app.docker.com/) and go to
   **Billing**.
1. From **Active subscriptions**, select **Manage** next to
   **Docker Agentic Platform**.
1. Select **Cancel subscription**.
1. Review your usage, then select **Cancel subscription** to confirm.

### Re-enable renewal

After you cancel, you can re-enable renewal at any time before the
current period ends. Your subscription then continues past the renewal
date.

1. Sign in to [Docker Home](https://app.docker.com/) and go to
   **Billing**.
1. From **Active subscriptions**, select **Manage** next to
   **Docker Agentic Platform**.
1. Select **Re-enable renewal**.

## Next steps

- To add a plan, see
  [Manage plans](/manuals/subscription-billing/manage/plans.md)
- To track usage across plans, see
  [Usage](/manuals/subscription-billing/manage/_index.md#usage)
