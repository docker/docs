---
title: Docker Sandboxes plans
linkTitle: Docker Sandboxes
description: >
  Learn about the sbx flex and sbx + plans for cloud sandbox compute and
  inference, including how to buy a plan, usage, billing cycle, adding funds,
  and cancellation.
keywords:
  cloud sandboxes, inference, prepaid balance, add funds, monthly inference,
  sbx flex, sbx plus, billing cycle, cancel plan, sandbox compute,
  docker sandboxes, usage and billing, buy a plan, balance
weight: 20
---

Docker Sandboxes plans are subscriptions for individual developers who want to
run Docker Sandboxes and use Docker AI Models.

- sbx&nbsp;flex is a pay-as-you-go plan type with no monthly fee. You can add
  inference to a prepaid balance.
- sbx&nbsp;+ is a monthly subscription that includes one sandbox and a fixed
  inference allowance per month.

This page documents subscribing and managing your Docker Sandboxes plan from
Docker Sandboxes web console. You can also complete these steps from
[Docker Home](/manuals/subscription-billing/manage/plans.md).

> [!TIP]
>
> For plan prices, sandbox rates, and sign up credits see the
> <a href="https://www.docker.com/pricing/" id="dkr_docs_pricing_docker_sandboxes" class="link" rel="noopener">Docker pricing page</a>.

## Add a Docker Sandboxes plan

To add a Docker Sandboxes plan in the web console:

1. Sign in to the
   [web console](https://sandboxes.docker.com/) with your
   individual account.
1. In the bottom-left corner of the sidebar, select your account name, then
   select **Usage & billing**.
1. On the **Plan** card, select **Choose a plan**.
1. In the **Choose your plan** dialog, pick sbx&nbsp;flex or sbx&nbsp;+.
1. If you don't have a payment card on file, add one. For sbx&nbsp;+, agree
   to the Subscription Service Agreement.
1. Select the **Pay** button to subscribe.

Once you set up your plan, a **Subscribed** confirmation appears. sbx&nbsp;+
includes one sandbox at no charge while you're subscribed. Every other sandbox
bills at the pay-as-you-go price.

## Usage

Usage for Docker Sandboxes is subject to
[fair use](#fair-use-policy).

Docker Sandboxes plans bill you for inference, compute, or both. The plan
you've subscribed to determines how you're billed:

- Compute bills to your monthly invoice by sandbox size and runtime.
- Inference draws from a monthly, prepaid allowance
  on sbx&nbsp;+, or from any funds you've added to your account as a top-up.

Both plans include a one-time promotional compute credit for eligible new
customers. The promotional credit applies to sandbox compute only and won't
apply to your inference balance. When you use the credit or it expires, your
sandboxes continue to run and Docker bills your compute accrual at the end
of your billing cycle.

### Sandbox compute

Both plans bill sandbox compute pay-as-you-go on your monthly invoice. Sandbox
size and runtime determines your bill's pay-as-you-go charge.

### Inference

Both plans let you add inference as funds so that you pay for
inference from a prepaid balance. Your Docker Sandboxes plan type determines how
inference lands in your funds:

- sbx&nbsp;flex has no monthly inference. You add inference by topping up.
- sbx&nbsp;+ includes an inference allowance each paid month, available once
  that month's payment clears. You can also add inference by topping up.

When your prepaid balance runs out, Docker AI Models stop until your next
monthly allowance or until you top up your balance with more inference.
Self-service inference does not incur postpaid overage charges.

> [!NOTE]
>
> An agent can make several requests while completing one coding task, so the
> cost depends on the model and tokens used across those requests. Model
> requests draw down your prepaid balance at the selected model's per-token
> rates.

## Billing cycle

Each plan begins on the day you sign up and bills monthly. Docker uses the funds that expire first. Unused funds are lost on their expiry
date.

- Compute credit expiries appear in the **Expires** column of
**What makes up your compute balance**.
- Inference expiry shows under
**Available inference balance** as a **Use by** date.

The monthly inference on sbx&nbsp;+ is valid for 31 days from payment and
inference top-ups are valid for 365 days from payment. The one-time promotional
compute credit expires after six months on both plans.

## Manage plan

Once you're subscribed, use the web console to check your balance, add funds,
or cancel sbx&nbsp;+.

### Check your balance and bill

To view prepaid balances and funds in the web console:

1. Sign in to the
   [web console](https://sandboxes.docker.com/) with your
   individual account.
1. In the bottom-left corner of the sidebar, select your account name, then
   select **Usage & billing**.
1. View your remaining balance from **Available inference balance** and
   **Available compute balance**.

### Add funds

Add funds to your inference balance on sbx flex and sbx&nbsp;+. To add funds
in the web console:

1. Sign in to the
   [web console](https://sandboxes.docker.com/) with your
   individual account.
1. In the bottom-left corner of the sidebar, select your account name, then
   select **Usage & billing**.
1. Select a value from **Additional inference credits**.
1. Confirm the value, card, and billing address, then agree to the Subscription
   Service Agreement.
1. Select **Pay**.

After payment, your new balance appears under **Available inference balance**,
shown against the running total of your top-ups.

### Cancel sbx +

Canceling sbx&nbsp;+ moves you to sbx&nbsp;flex at the end of your billing
period. Your plan and its included inference stay until the billing period
ends, and you are not refunded for remaining balances.

To cancel sbx&nbsp;+ in the web console:

1. Sign in to the
   [web console](https://sandboxes.docker.com/) with your
   individual account.
1. In the bottom-left corner of the sidebar, select your account name, then
   select **Usage & billing**.
1. From **Current plan**, select **Change or cancel**.
1. In the **Change plan** dialog, select **Cancel plan**.
1. Confirm by selecting **Cancel plan**.

## Fair use policy

When using Docker inference, users should be aware that excessive data
transfer, pull rates, or data storage can lead to throttling, or additional
charges. To ensure fair resource usage and maintain service quality, Docker
reserves the right to impose restrictions or apply additional charges to
accounts exhibiting excessive data and storage consumption.

## Next steps

- Read the [Docker Sandboxes overview](/manuals/sandboxes/_index.md) to learn
  how you can control what a coding agent can access.
- [Run your first sandbox](/manuals/sandboxes/get-started.md) locally or in the cloud.
