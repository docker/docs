---
title: Credential storage and scope
description: Find where secrets are available and what happens when you move a sandbox.
keywords: docker sandboxes, credentials, secrets, proxy
weight: 10
---

## Where a saved secret is available

A service secret saved with the CLI is shared by default within the store
you choose. The default scope is global for local CLI secrets and account-wide
for cloud CLI secrets. A sandbox-specific API key or token takes precedence for that
sandbox. The web console manages its own secrets.

| Where you launch | Storage and scope | When the choice matters |
| --- | --- | --- |
| [Local CLI](/manuals/sandboxes-cli/configuration/credentials/_index.md) | The host keychain stores service secrets. Linux and Windows sessions without keychain access use a file store. | Changes to service secrets take effect in running local sandboxes. A dynamic source can retrieve a value from a host command or vault. |
| [Cloud CLI](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret) | The CLI saves the credential in the cloud secret store. | Set sandbox-scoped secrets before creating the sandbox. Cloud secret commands accept literal values and supported OAuth credentials. Registry credentials and dynamic resolvers are local CLI features. |
| [Web console](/manuals/sandboxes-web/secrets.md) | Save a credential under **Secrets** or enter it in the launcher. The kit determines which credentials the launcher offers. | Choose credentials when launching the sandbox. A key saved with the cloud CLI will not appear in the console picker. |

When multiple local sources supply a value for the same service, the stored service secret takes precedence.

## What happens when you move a sandbox

Managed secrets stay in the source store when you move a sandbox. If you
signed in interactively and the client saved credentials inside the sandbox,
those files travel with the rest of the filesystem in a template or snapshot. Sign out and
remove credential files before capturing the sandbox, then configure the
managed credentials the destination needs. See [Move a sandbox](/manuals/sandboxes-cli/cloud/move.md).

For OS-specific storage locations and the Linux keychain fallback, see
[Find the local secret store](/manuals/sandboxes-cli/configuration/credentials/local-secret-store.md).
