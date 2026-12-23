---
title: How credential injection works
description: Understand how sandbox proxies use service and custom secrets for outbound requests.
keywords: docker sandboxes, credentials, secrets, proxy
weight: 20
---

Credential injection lets an agent authenticate to a service without
handling the API key itself. A proxy checks outgoing requests and adds
the stored credential when the request matches the rules for that service.

## Service secrets in a local sandbox

A local agent sends an HTTPS request with a placeholder such as
`proxy-managed`. The host proxy checks the endpoint against the kit's service
declaration and writes the credential into the specified header before
forwarding the request. An agent that calls two providers can therefore use a
different credential for each endpoint.

Credential bindings record the mechanisms and destination domains you approve
for a local kit. The proxy uses these approvals when supplying the credential.
See [Configure credential bindings](/manuals/sandboxes-cli/configuration/credentials/kit-approval.md).

### OAuth sign-in

With managed OAuth sign-in, the local proxy keeps the tokens on the host by
default. The agent receives placeholders. When the agent calls the provider's
API, the proxy supplies the access token.

A kit author can explicitly request [OAuth passthrough](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/credential@1.md)
for a client that needs to read the provider's original token response. When
the proxy passes that response through, the client can read the tokens inside
the sandbox.

## What triggers custom header injection

- With a local custom secret, the client sends the configured placeholder to
  a matching host. The proxy substitutes the credential.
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
