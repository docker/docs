---
title: Docker Agentic Platform plans
linkTitle: Docker Agentic Platform
description: >
  Learn about Docker Agentic Platform for individual developers,
  including usage, pay-as-you-go billing cycle, and cancellation.
keywords:
  docker agentic platform, cloud sandboxes, mcp gateway,
  pay-as-you-go, paygo, metered billing, billing cycle, personal
  subscription, cancel subscription, sandbox compute, usage and
  billing
weight: 60
aliases:
  - /subscription/plans/docker-agentic-platform/
---

[Docker Agentic Platform](https://sandboxes.docker.com/) is a
pay-as-you-go plan for running agent and tool workloads in isolated sandboxes.
It also includes access to [Docker Offload](/manuals/offload/_index.md). You
pay for the usage you accrue without a recurring subscription fee.

If you're subscribing for the first time, choose a
[Docker Sandboxes plan](/manuals/subscription-billing/plans/docker-sandboxes.md)
from the Docker Sandboxes web console. If you have a Docker Agentic Platform
plan and want to switch to a Docker Sandboxes plan,
[Add a Docker Sandboxes plan](/manuals/subscription-billing/plans/docker-sandboxes.md#add-a-docker-sandboxes-plan)
from the web console. It will cancel your Docker Agentic Platform plan and
migrate you to a Docker Sandboxes plan automatically.

> [!NOTE]
>
> Docker charges you through a Docker Sandboxes plan or the Docker Agentic
> Platform plan, but not both. When you're subscribed to either plan, you can
> access your sandboxes through the
> [Docker Sandboxes web console](/manuals/sandboxes-web/_index.md).

## Usage

Docker Agentic Platform lets you bring your own API keys for inference. Your
inference provider handles those costs. Your subscription is attached to your
individual Docker account, even if you belong to an organization.

After you subscribe, your invoice reflects metered, pay-as-you-go
compute usage. Docker meters compute usage in seconds, based on sandbox
runtime and the vCPU plus memory configuration you choose at setup.
Different sandbox configurations can produce different costs.

To track usage for Docker Agentic Platform from Docker Home:

1. Sign in to [Docker Home](https://app.docker.com/), then choose your
   account.
1. Go to **Billing** to view the Overview page, then go to **Active
   subscriptions**.
1. Select **Manage** next to **Docker Agentic Platform**.
1. View the estimated totals and usage for the current pay period.

You can track usage and pricing from the
[Usage & billing](https://sandboxes.docker.com/usage) page in the web
console.

## Billing cycle

Docker Agentic Platform is billed monthly on the day you subscribe.
Your invoice reflects compute usage accrued during the previous period.
For example:

- If you subscribed on September 10, you are billed on October 10.
- Your invoice from October 10 reflects accrued usage from September 10
  through October 9.
- Your invoice can take up to 24 hours after your billing date to
  appear.

Credits are applied to your costs at the end of the billing period.

## Cancel a plan

Canceling Docker Agentic Platform disables subscription renewal at the
start of the next plan period. Docker bills you for usage at the end of
the plan period.

1. Sign in to [Docker Home](https://app.docker.com/) and go to
   **Billing**.
1. From **Active subscriptions**, select **Manage** next to
   **Docker Agentic Platform**.
1. Select **Cancel subscription**.
1. Review your usage, then select **Cancel subscription** to confirm.

## Re-enable renewal

After you cancel, you can re-enable renewal at any time before the
current period ends. Your subscription then continues past the renewal
date.

1. Sign in to [Docker Home](https://app.docker.com/) and go to
   **Billing**.
1. From **Active subscriptions**, select **Manage** next to
   **Docker Agentic Platform**.
1. Select **Re-enable renewal**.

## Next steps

- To choose a Docker Sandboxes plan, see
  [Docker Sandboxes plans](/manuals/subscription-billing/plans/docker-sandboxes.md).
- To learn about Docker Sandboxes, see the
  [Docker Sandboxes manual](/manuals/sandboxes/_index.md).
- To run sandboxes from the command line, see the
  [sbx CLI manual](/manuals/sandboxes-cli/_index.md).
- To use the Docker Sandboxes web console, see the
  [web console manual](/manuals/sandboxes-web/_index.md).
