---
title: Credentials and secrets
description: Choose credentials for the services your sandbox uses.
keywords: docker sandboxes, credentials, secrets, proxy
weight: 60
---

When your agent needs an API key or token to call a service, you can save
the credential as a secret. For example, an agent that uses
[Docker AI Models](../models.md) can run without a separate model provider
key, but it still needs a GitHub credential to open a pull request.

With [credential injection](injection.md), a proxy outside the sandbox
adds the API key to matching requests so the agent can use the service without
reading the key. [Where you save the secret](storage.md) determines which
sandboxes can use it.

## Service secrets

Use a service secret for [built-in services](/manuals/sandboxes-cli/configuration/credentials/_index.md#built-in-services)
such as Anthropic, OpenAI, and GitHub. Your [kit](../kits/_index.md) can
also define services of its own. In both cases, the authentication rules
are already in place. You supply the credential.

For example, to use Claude Code with an Anthropic API key, save the key
for the Anthropic service with the
[CLI](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret)
or in the [web console](/manuals/sandboxes-web/secrets.md#configure-a-secret).
Some agents also support signing in to a provider with OAuth.

## Custom secrets

Use a custom secret if the service isn't built in and your kit doesn't
define it. You specify which hosts can receive the credential.

For example, if your agent needs to look up an issue in your company's
internal tracker, create a custom secret with the tracker's API token
and hostname. You can use the existing kit.

[Configure a custom secret with the CLI](/manuals/sandboxes-cli/configuration/credentials/custom-secrets.md)
or [add one in the web console](/manuals/sandboxes-web/secrets.md#add-a-custom-secret).

## Credentials for images and tools

To pull a private image or kit locally, configure
[registry credentials](/manuals/sandboxes-cli/configuration/credentials/registry-access.md).

The local MCP gateway uses its own secrets to connect to MCP servers on
behalf of agents. See how [MCP tools](../mcp-tools.md) connect to a sandbox and how to configure
[MCP secrets](/manuals/sandboxes-cli/mcp-gateway.md#manage-header-secrets).
