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
grid:
  - title: Get started
    description: Run your first command in a local sandbox.
    link: /ai/sandboxes-api/get-started/
    icon: rocket
  - title: Guides
    description: Work with processes, files, storage, and other sandbox features.
    link: /ai/sandboxes-api/guides/
    icon: book-open
  - title: Workflows
    description: Transfer job files, save agent state, and reuse storage.
    link: /ai/sandboxes-api/workflows/
    icon: terminal
  - title: Connect
    description: Set up a local connection or authenticate to Cloud.
    link: /ai/sandboxes-api/connect/
    icon: key
  - title: Go SDK
    description: Install the Go SDK and find runnable examples.
    link: /ai/sandboxes-api/go-sdk/
    icon: code
  - title: HTTP API reference
    description: Look up operations, request fields, and response schemas.
    link: /reference/api/sandboxes/latest/
    icon: list
---

Create local or Cloud sandboxes and run commands from your application with
the HTTP API or Go SDK.

> [!NOTE]
>
> This API is experimental. Features, interfaces, and behavior may change.

{{< grid level=2 >}}

For integrations using `https://connect.docker.com/sandboxes`, see the [legacy HTTP reference](/reference/api/sandboxes/legacy/).

Report issues in the [Docker Sandboxes issue tracker](https://github.com/docker/sbx-releases/issues) with `[API]` in the title.
