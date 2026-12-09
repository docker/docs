---
title: Authenticate to Docker Sandboxes
linkTitle: Cloud authentication
description: Obtain a Cloud bearer token and configure curl or the Go SDK.
keywords: Docker Sandboxes, authentication, bearer token, Go SDK
weight: 40
params:
  sidebar:
    group: Setup and support
---

## Prerequisites

- A Docker account with [Cloud access enabled](/manuals/agentic-platform/signup.md#activate-cloud-access).
- A [personal access token (PAT)](/manuals/security/access-tokens/personal-access-tokens.md)
  for that account with **Allow Cloud Sandboxes access** selected (`sandbox:use`).

For the examples on this page, export your Docker username as
`DOCKER_API_USERNAME` and your PAT as `DOCKER_API_PAT`.

## Go SDK

Create a Cloud client with `sandbox.PATAuth`. The client exchanges your PAT for
a bearer token and refreshes it as needed.

```go
client, err := sandbox.NewCloudClient(sandbox.PATAuth(
    os.Getenv("DOCKER_API_USERNAME"),
    os.Getenv("DOCKER_API_PAT"),
))
```

If you already have a bearer token, pass
`sandbox.TokenAuth(sandbox.StaticToken(token))` to `NewCloudClient`.
For a token that needs refreshing, provide a renewing token source to `TokenAuth`.

## HTTP API

Get a bearer token from Docker Hub's
[Create access token endpoint](/reference/api/hub/latest/operations/AuthCreateAccessToken/).
Send your username as `identifier` and your PAT as `secret`.

This example uses curl 8.3 or later to build the JSON request from environment
variables.

```bash
curl --silent --show-error --fail-with-body \
  --variable '%DOCKER_API_USERNAME' \
  --variable '%DOCKER_API_PAT' \
  --expand-json '{
    "identifier": "{{DOCKER_API_USERNAME:json}}",
    "secret": "{{DOCKER_API_PAT:json}}"
  }' \
  https://hub.docker.com/v2/auth/token
```

Copy the `access_token` value from the JSON response. Run the following
command, paste the token, and press Enter to export it as `DOCKER_API_TOKEN`.

```bash
read -rs DOCKER_API_TOKEN && export DOCKER_API_TOKEN
```

Send `Authorization: Bearer $DOCKER_API_TOKEN` on requests to
`https://public-api.docker.com`. Exchange the PAT again when the bearer token
expires.

If Cloud returns `DOCKER_CREDENTIAL_REQUIRED`, use
[Exchange a Docker identity token](/reference/api/sandboxes/latest/operations/exchangeIdentity/)
to store the credential the operation requires. For other authentication
errors, see [Troubleshooting](troubleshooting.md).

See [Reach a service inside a sandbox](go-sdk/connectivity.md) to connect
to a published service, or use a [sandbox secret](go-sdk/secrets.md) to
provide credentials to a workload.
