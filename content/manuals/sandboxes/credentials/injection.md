---
title: How credential injection works
description: Understand how sandbox proxies use service and custom secrets for outbound requests.
keywords: docker sandboxes, credentials, secrets, proxy
weight: 20
---

Credential injection lets an agent authenticate to a service without
handling the API key itself. A proxy checks outgoing requests and adds
the stored credential when the request matches the rules for that service.

## Service secrets

For a service secret, the kit defines which requests use the credential.
An agent that calls two providers can use a different credential for each
endpoint.

For example, in a local sandbox, the agent sends an HTTPS request with a
placeholder such as `proxy-managed`. The host proxy replaces the placeholder
with the stored credential before forwarding the request.

[Credential bindings](/manuals/sandboxes-cli/configuration/credentials/kit-approval.md)
let you control which domains can receive a service's API keys or OAuth tokens.

### OAuth sign-in

With managed OAuth sign-in, the local proxy keeps the tokens on the host by
default. The agent receives placeholders. When the agent calls the provider's
API, the proxy supplies the access token.

A kit author can explicitly request [OAuth passthrough](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/credential@1.md)
for a client that needs to read the provider's original token response. When
the proxy passes that response through, the client can read the tokens inside
the sandbox.

## Custom secrets

For a custom secret, you specify which hosts can receive the credential.
When you create a secret with the CLI, you can use the default headers or
[choose request headers](/manuals/sandboxes-cli/configuration/credentials/custom-secrets.md#choose-request-headers)
for that secret.

What triggers injection depends on where you configure the secret.

- With a local custom secret, the client sends the placeholder in one of
  the allowed headers to a matching host. The proxy replaces the placeholder
  with the credential.
- With a cloud CLI custom secret, the proxy sets the configured header on
  requests to a matching destination host. It can supply the header even when
  the client sends no placeholder.
- With a console custom secret, copy the generated placeholder and use it
  where the client expects the token. The proxy substitutes the value only
  for requests to the configured hosts.

## Credential injection over plaintext HTTP

In local sandboxes, the proxy injects credentials only into HTTPS requests by
default. If a service uses plaintext HTTP, you can use
[`secret.allowPlaintextHTTP`](/manuals/sandboxes-cli/configuration/settings.md#secretallowplaintexthttp)
to enable injection for eligible API keys, OAuth access tokens, and custom
secrets.

Plaintext HTTP sends credentials without encryption. Anyone who intercepts
the request can read the credential or modify the request in transit.
