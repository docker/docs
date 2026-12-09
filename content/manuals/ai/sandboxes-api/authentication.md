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

Use the Docker account with [Cloud access enabled](/manuals/agentic-platform/signup.md#activate-cloud-access). Make calls to `https://public-api.docker.com`. A Docker personal access token (PAT) can be exchanged for a bearer token. When you [create the PAT](/manuals/security/access-tokens/personal-access-tokens.md), select **Allow Cloud Sandboxes access**. This grants the `sandbox:use` scope. Exchange a PAT from the account that will own the sandbox. Set and export `DOCKER_API_USERNAME` and `DOCKER_API_PAT` in your shell.

## Go SDK

Create a Cloud client with a PAT in a long-running application. The SDK exchanges the PAT and manages the resulting token:

```go
client, err := sandbox.NewCloudClient(sandbox.PATAuth(
    os.Getenv("DOCKER_API_USERNAME"),
    os.Getenv("DOCKER_API_PAT"),
))
```

To use an existing bearer token, pass `sandbox.TokenAuth(sandbox.StaticToken(token))` to `NewCloudClient`. The file-transfer workflow uses a bearer token for direct HTTP calls. A long-running program can supply a renewing token source through `TokenAuth`.

## HTTP API

Exchange the PAT for a bearer token using Docker Hub's
[Create access token endpoint](/reference/api/hub/latest/operations/AuthCreateAccessToken/).
Send your Docker username as `identifier` and the PAT as `secret`.
Export the returned `access_token` to authenticate your Sandboxes API requests:

```bash
DOCKER_API_TOKEN=$(
  jq -n '{identifier:env.DOCKER_API_USERNAME,secret:env.DOCKER_API_PAT}' |
    curl --silent --show-error --fail \
      --header 'Content-Type: application/json' --data-binary @- \
      https://hub.docker.com/v2/auth/token |
    jq -er '.access_token | select(type == "string" and length > 0)'
) && export DOCKER_API_TOKEN
```

Send `Authorization: Bearer $DOCKER_API_TOKEN` on API requests. Exchange credentials again when a fixed token expires.

For a local sandbox, the daemon uses its own Docker sign-in. See [Connect locally](connect.md#local).

## Access a workload inside a sandbox

The Cloud management token authenticates requests to the Sandboxes API. For a service exposed from a sandbox, use the access mechanism for that [connection](go-sdk/guides/connectivity.md). To give the workload a credential for another service, use a [sandbox secret](go-sdk/guides/secrets.md).

For authentication failures, see [Troubleshooting](troubleshooting.md).

Some Cloud operations require a stored Docker identity for the account in addition to the bearer credential on the request. Follow the [identity exchange](/reference/api/sandboxes/latest/operations/exchangeIdentity/) contract when the API reports that requirement.

## HTTP operation reference

- [Exchange a Docker identity token](/reference/api/sandboxes/latest/operations/exchangeIdentity/)
