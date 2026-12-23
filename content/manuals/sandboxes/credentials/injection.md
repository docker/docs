---
title: How credential injection works
description: Understand how sandbox proxies use service and custom secrets for outbound requests.
keywords: docker sandboxes, credentials, secrets, proxy
weight: 20
---

Credential injection lets an agent authenticate to a service without
handling the API key itself. A proxy outside the sandbox checks outgoing
requests and adds the appropriate credential to each matching request.

Imagine an agent that reads issues from your company's tracker and uses
Anthropic to summarize them. The agent needs two credentials, one for
each API. The proxy uses the destination of each request to decide which
credential to supply.

## Service secrets

A service secret is a credential you save under a service name, such as
`anthropic`. A [kit](../kits/_index.md) uses that name to refer to the
credential and specifies which domains should receive it and how to add
it to requests.

In this example, you run a custom kit in a local sandbox and save your
Anthropic API key under `anthropic`.

1. The kit declares that requests to `api.anthropic.com` need the
   `anthropic` API key in the `x-api-key` header.
2. When you approve the kit's use of the key, `sbx` records the approved
   domain in a [credential binding](/manuals/sandboxes-cli/configuration/credentials/kit-approval.md).
   The key stays in the [secret store](storage.md).
3. The agent sends an HTTPS request to `api.anthropic.com` with
   `proxy-managed` in the `x-api-key` header. The proxy checks the kit's
   rules and your approval, replaces the placeholder with the stored key,
   and forwards the request.

### OAuth sign-in

With managed OAuth sign-in, the local proxy keeps the tokens on the host by
default. The agent receives placeholders. When the agent calls the provider's
API, the proxy supplies the access token.

A kit author can explicitly request [OAuth passthrough](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/credential@1.md)
for a client that needs to read the provider's original token response. When
the proxy passes that response through, the client can read the tokens inside
the sandbox.

## Custom secrets

With a custom secret, you specify which hosts can receive the credential.
If the kit doesn't declare a service for the issue tracker, you can save
the tracker's token with the hostname `issues.example.com` without
changing the kit.

When the agent requests an issue from `issues.example.com`, the local
proxy replaces the custom secret's placeholder with the tracker's token.
When the agent asks `api.anthropic.com` to summarize the issue, the proxy
adds the Anthropic key and leaves the tracker's token out of the request.

## Credential injection over plaintext HTTP

In local sandboxes, the proxy injects credentials only into HTTPS requests by
default. If a service uses plaintext HTTP, you can use
[`secret.allowPlaintextHTTP`](/manuals/sandboxes-cli/configuration/settings.md#secretallowplaintexthttp)
to enable injection for eligible API keys, OAuth access tokens, and custom
secrets.

Plaintext HTTP sends credentials without encryption. Anyone who intercepts
the request can read the credential or modify the request in transit.
