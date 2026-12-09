---
title: Docker Sandboxes HTTP API
linkTitle: HTTP API
description: Call the Sandboxes HTTP API over the local daemon socket or the Cloud endpoint.
keywords: Docker Sandboxes, HTTP API, OpenAPI, curl
weight: 20
---

[Run your first HTTP request](get-started.md) with curl over the local daemon
socket, or set up [Cloud authentication](../authentication.md#http-api) for
Docker-managed execution.

Use the [HTTP API reference](/reference/api/sandboxes/latest/) for request
fields, responses, and the OpenAPI download. It covers operations such as
[transferring files](/reference/api/sandboxes/latest/operations/getSandboxFileContent/),
[creating snapshots](/reference/api/sandboxes/latest/operations/createSnapshot/),
[managing images](/reference/api/sandboxes/latest/operations/createImage/),
and [scheduling work](/reference/api/sandboxes/latest/operations/createSchedule/).

See [Cloud versus local](../cloud-vs-local.md) for deployment differences or
[Troubleshooting](../troubleshooting.md) for rate limits and errors.
