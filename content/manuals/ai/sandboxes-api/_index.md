---
title: Docker Sandboxes API and Go SDK
linkTitle: Sandboxes API and SDK
description: Build local and Cloud sandbox workflows with the HTTP API and Go SDK.
keywords: Docker Sandboxes, Cloud, HTTP API, Go SDK
weight: 15
aliases:
  - /ai/sandboxes/api/
params:
  apiReferenceBanner: false
  sidebar:
    group: AI and agents
cascade:
  params:
    apiReferenceBanner: false
---

Use the Docker Sandboxes API and Go SDK to create local or Cloud sandboxes and run work in them from an application or automation.

- [Get started](get-started.md) to run your first command and confirm cleanup.
- [Browse the guides](guides/_index.md) for processes, storage, connectivity, credentials, and scheduled work.
- [Run a complete workflow](workflows/_index.md) to pass files through a job or carry a checkpoint across sandboxes.
- [Read the HTTP API reference](/reference/api/sandboxes/latest/) for request and response schemas.
- [Use the Go SDK](go-sdk.md) to see client setup and common SDK methods.

Start with the [local daemon](connect.md#local), or set up [Cloud authentication](authentication.md) for Docker-managed execution. [Compare Cloud and local API support](cloud-vs-local.md) and see [Troubleshooting](troubleshooting.md) for request failures and recovery.

> [!NOTE]
>
> This API is experimental. Features, interfaces, and behavior may change.

For integrations using `https://connect.docker.com/sandboxes`, see the [legacy API and TypeScript SDK guides](legacy/_index.md) and [legacy HTTP reference](/reference/api/sandboxes/legacy/).

## Send feedback

Report API and SDK issues in the [Docker Sandboxes issue tracker](https://github.com/docker/sbx-releases/issues). Prefix the issue title with `[API]`.
