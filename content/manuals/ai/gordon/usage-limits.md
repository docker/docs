---
title: Gordon usage limits
linkTitle: Usage limits
description: How Gordon usage quotas and reset windows work in Docker Desktop and the CLI
weight: 50
keywords: [gordon, usage, limits, quota, reset windows]
aliases:
  - /subscription-billing/plans/gordon/
  - /subscription/plans/gordon/
  - /subscription/products/gordon/
  - /subscription/gordon/
---

{{< summary-bar feature_name="Gordon" >}}

Gordon is free to use and comes with a usage limit. In Docker Desktop and the
CLI, usage counts toward your Docker account's limit.

## Usage limits

Existing paid subscribers keep their plan limits until May 31, 2027. After
that date, the standard limits described here apply. See the
[Gordon plan changes FAQs](./faq.md) for details.

The number of questions you can ask depends on their complexity. Questions
that involve more context, files, or Docker operations use more of your limit. Standard usage limit rates are measured in questions:

| Usage limit | Per 4 hours | Per day | Per month |
| ----------- | ----------- | ------- | --------- |
| Base        | ~40         | ~100    | ~180      |

## Reset windows

Usage limits apply across 4-hour, daily, and monthly windows. These windows
reset at fixed UTC times:

- Every four hours, starting at 00:00 UTC
- Daily at 00:00 UTC
- Monthly on the first day of each calendar month at 00:00 UTC

If you reach a usage limit, wait for the applicable window to reset before
using Gordon again.

## View your usage

Docker Desktop shows a usage indicator so you can see how close you are to
your limit.

## Fair use

Gordon is free to use, and usage limits apply to every account. To keep Gordon available and responsive for everyone, Docker may throttle or restrict access for excessive or abusive usage, including:

- Usage that consumes a disproportionate share of capacity
- Usage intended to get around the limits
- Automated or programmatic use of Gordon outside of Docker Desktop and the `docker ai` CLI

Docker reserves the right to restrict or suspend access for accounts that exceed fair use.

### Abuse rate limit

To protect the service and its infrastructure, Gordon also has an abuse rate limit. This limit:

- Applies per account, and equally to all accounts
- Is separate from the usage limits described earlier
- Changes over time depending on load and other factors
- Is designed to be reached only by unusual spikes in activity, not by typical use

You can tell the abuse rate limit apart from a usage limit by the message you see. When you reach a usage limit, Gordon tells you when the applicable window resets. When you reach the abuse rate limit, Gordon returns a `429 Too Many Requests` response URL. 
