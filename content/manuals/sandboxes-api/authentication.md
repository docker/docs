---
title: Authenticate to Docker Sandboxes
linkTitle: Cloud authentication
description: Authenticate to Docker Cloud Sandboxes with a personal access token or use your Docker sign-in from inside a sandbox.
keywords: Docker Sandboxes, authentication, bearer token, Go SDK, TypeScript SDK
weight: 40
params:
  sidebar:
    group: Setup and support
aliases:
  - /ai/sandboxes-api/authentication/
---

You need a Docker account with [Cloud access enabled](/manuals/sandboxes-web/signup.md#activate-cloud-access).
You can authenticate your application with a personal access token (PAT).
If you're developing [inside a sandbox](#access-the-cloud-api-from-a-sandbox),
you can use your host's Docker sign-in instead.

## Authenticate with a personal access token

[Create a PAT](/manuals/security/access-tokens/personal-access-tokens.md) with
**Allow Cloud Sandboxes access** selected (`sandbox:use`). To resolve kits,
including when you create a sandbox in the SDK quickstart, also select
**Repo Read-only** under **Repository permissions**. The examples don't
require write access.

Exchange the PAT for a short-lived bearer token to send with each API request.

For the following examples, set the environment variable
`DOCKER_API_USERNAME` to your Docker username and `DOCKER_API_PAT` to your PAT.
In PowerShell, use `$env:DOCKER_API_USERNAME` and `$env:DOCKER_API_PAT`.

<span id="go-sdk"></span>

### SDK

{{< tabs group="sandboxes-sdk" persist=true >}}
{{< tab name="Go" >}}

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

{{< /tab >}}
{{< tab name="TypeScript" >}}

Pass your username and PAT to `Client.cloud`. The SDK exchanges the PAT
for a bearer token.

```typescript
import { Client } from "@docker/sandbox-sdk";

const username = process.env.DOCKER_API_USERNAME;
const pat = process.env.DOCKER_API_PAT;

if (!username || !pat) {
  throw new Error("Set DOCKER_API_USERNAME and DOCKER_API_PAT");
}

const client = Client.cloud({ username, pat });
```

If you already have a bearer token, use `Client.cloud({ token })`.

{{< /tab >}}
{{< /tabs >}}

### HTTP API

Exchange your PAT for a bearer token using Docker Hub's
[Create access token endpoint](/reference/api/hub/latest/operations/AuthCreateAccessToken/).
Send your username as `identifier` and your PAT as `secret`.

The response contains the bearer token in `access_token`. Send it in the
`Authorization` header of each request to `https://public-api.docker.com`.
When the bearer token expires, repeat the exchange with your PAT.

{{< tabs group="sandboxes-os" >}}
{{< tab name="macOS and Linux" >}}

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

Copy the `access_token` value. Run the following command, paste the token, and
press Enter.

```bash
read -rs DOCKER_API_TOKEN && export DOCKER_API_TOKEN
```

Use the token to list your Cloud sandboxes.

```bash
curl -sSi -H "Authorization: Bearer $DOCKER_API_TOKEN" \
  https://public-api.docker.com/v0/sandboxes
```

{{< /tab >}}
{{< tab name="Windows" >}}

This PowerShell example stores the bearer token in `DOCKER_API_TOKEN` without
printing it.

```powershell
$body = @{
    identifier = $env:DOCKER_API_USERNAME
    secret = $env:DOCKER_API_PAT
} | ConvertTo-Json

$env:DOCKER_API_TOKEN = (Invoke-RestMethod -Method Post `
    -Uri https://hub.docker.com/v2/auth/token `
    -ContentType 'application/json' -Body $body).access_token
```

Use the token to list your Cloud sandboxes.

```powershell
Invoke-RestMethod -Uri https://public-api.docker.com/v0/sandboxes `
    -Headers @{ Authorization = "Bearer $env:DOCKER_API_TOKEN" }
```

{{< /tab >}}
{{< /tabs >}}

For help with authentication errors, see [Troubleshooting](troubleshooting.md).

## Access the Cloud API from a sandbox

The community-maintained [Sandboxes API kit](https://github.com/cdupuis/sandboxes-api-kit)
is a mixin that lets you use your host's `sbx login` session from inside a
sandbox. The sandbox proxy adds your bearer token to requests to
`public-api.docker.com`. You don't need to create a PAT or pass a token into
the sandbox.

> [!IMPORTANT]
>
> Any process in the sandbox can manage Cloud sandboxes with your account's
> permissions, including creating and deleting them. Use this mixin only with
> code and agents you trust.

On your host, sign in and start a shell sandbox with the mixin.

```console
$ sbx login
$ sbx run shell --kit ghcr.io/cdupuis/sandboxes-api-kit:latest
```

In the sandbox shell, list your Cloud sandboxes.

```console
$ curl -sS https://public-api.docker.com/v0/sandboxes
```

If you're writing a Go application, see how the kit's
[Go example](https://github.com/cdupuis/sandboxes-api-kit/blob/main/cmd/sbxdemo/main.go)
passes a custom token source to `sandbox.TokenAuth`. The token source reads
the placeholder in `DOCKER_API_TOKEN` and leaves the expiry unset. The proxy
replaces the placeholder with your current bearer token on each request.
