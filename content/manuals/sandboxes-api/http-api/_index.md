---
title: Docker Sandboxes REST API
linkTitle: REST API
description: Call the Sandboxes REST API over the local daemon socket or the Cloud endpoint.
keywords: Docker Sandboxes, REST API, HTTP API, OpenAPI, curl
weight: 20
aliases:
  - /ai/sandboxes-api/http-api/
---

Create a sandbox, run a command, and read its output from any HTTP client.
Those requests use the same `/v0` paths on your machine and in Cloud.
The `/v0` API is experimental and may introduce breaking changes.

## Make your first request

Try the [REST API quickstart](get-started.md) to run `echo` in a disposable local
sandbox. To work with Cloud sandboxes,
[get a bearer token](../authentication.md#http-api) and send requests to
`https://public-api.docker.com`.

## Look up an endpoint

Find request fields, response schemas, and the OpenAPI download in the
[API reference](/reference/api/sandboxes/latest/). Check
[feature availability](../cloud-vs-local.md) for operations that depend on
where the sandbox runs.

If your integration uses the deprecated Sandboxes API, see the
[legacy API reference](/reference/api/sandboxes/legacy/).
