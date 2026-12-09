---
title: Docker Sandboxes HTTP API
linkTitle: HTTP API
description: Call the Sandboxes HTTP API over the local daemon socket or the Cloud endpoint.
keywords: Docker Sandboxes, HTTP API, OpenAPI, curl
weight: 20
---

Use the Sandboxes HTTP API to create a sandbox, run a command, and read its
output from any HTTP client. The same `/v0` paths handle those tasks on your
machine and in Cloud.

## Make your first request

The [HTTP quickstart](get-started.md) walks through creating a local sandbox,
running a command, and deleting the sandbox with curl over the daemon socket.
For Cloud, [get a bearer token](../authentication.md#http-api) and send requests
to `https://public-api.docker.com`.

## Look up an endpoint

Find request fields, response schemas, and the OpenAPI download in the
[API reference](/reference/api/sandboxes/latest/). Check
[feature availability](../cloud-vs-local.md) for operations that depend on
where the sandbox runs.
