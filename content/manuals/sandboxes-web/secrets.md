---
title: Secrets
description: Save and manage API keys and tokens for cloud sandboxes in the Docker Sandboxes web console.
keywords: docker sandboxes, web console, secrets, api keys, service credentials, proxy
weight: 40
aliases:
  - /agentic-platform/secrets/
  - /agentic-platform/guides/manage-secrets/
---

Use **Secrets** to save credentials for agents you launch in the console.
If you saved a key with the CLI, enter it in the console before using it here.
See [Where a saved secret is available](/manuals/sandboxes/credentials/storage.md#where-a-saved-secret-is-available).

You can use your Docker inference credits to
[launch with Docker AI Models](start.md#launch-with-docker-ai-models) without
saving a model provider key. If you choose your own model
provider and authenticate with an API key, save that key as a secret. Tools such as GitHub may need
a token with either model source.

You can save credentials for the following services:

| Service       | Secret ID           | Used by                                           |
| ------------- | ------------------- | ------------------------------------------------- |
| Anthropic     | `ANTHROPIC_API_KEY` | Claude Code, OpenCode, and Hermes with Anthropic models |
| OpenAI        | `OPENAI_API_KEY`    | Codex, OpenCode, and Hermes with OpenAI models     |
| Google | `GEMINI_API_KEY` | Gemini CLI, Antigravity, and OpenCode with Google models |
| Groq          | `GROQ_API_KEY`      | OpenCode with Groq models                         |
| xAI           | `XAI_API_KEY`       | OpenCode with xAI models                          |
| GitHub        | `GITHUB_TOKEN`      | Copilot and kits that support GitHub access       |

Each kit supports a particular set of credentials. For example, a Codex
sandbox doesn't use your Anthropic key. OpenCode supports all the listed model
providers. To use your own provider with Hermes, supply an Anthropic or OpenAI key. The built-in
provider list doesn't include OpenRouter.

For custom kits, the launcher shows the supported credentials listed in the
kit's definition.

## GitHub credential

The web console saves one `GITHUB_TOKEN` per account under **Secrets**,
including when you enter it in the launcher. All [GitHub triggers](triggers.md)
use that token. Before replacing it,
check which repositories and permissions your triggers and other sandboxes
need. Granting the token write access so you can push from one sandbox
also gives your trigger agents that access.

All curated kits offer the **GitHub token** option in the launcher. Custom
kits must declare a GitHub credential to offer it. Copilot uses the same
token to run the agent and access GitHub repositories.

### Use SSH for Git

If your trigger only reads pull requests, you can keep the saved token
read-only and push changes over SSH from a separate sandbox.

1. In the sandbox where you want to push, set up a dedicated
   [GitHub deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys#set-up-deploy-keys)
   for that repository. Select **Allow write access** when you add the
   public key to GitHub. Keep the private key out of the trigger's sandbox.
2. Check that the sandbox's [network policy](policies.md) permits SSH to
   `github.com` on port 22.
3. Clone the repository using its SSH URL. If you already cloned it over
   HTTPS, update the remote. Replace `OWNER` and `REPO` with the repository
   owner and name.

   ```console
   $ git remote set-url origin git@github.com:OWNER/REPO.git
   ```

For [commit signing](sandboxes.md#sign-git-commits), use the signing key
in **Settings**. Signing a commit and authenticating a push use separate
keys. GitHub API operations, such as posting a pull request review, still
require a token with the corresponding permissions.

## Configure a secret

To configure a credential before launching a sandbox:

1. Open **Secrets** and find the service.
2. Select the edit icon for that service.
3. Enter its API key or token and save the value.

You can also add or edit credentials from **New** when you launch a sandbox.
For a single provider credential, select its prompt to enter the value inline.
For multiple provider credentials, open the provider control to add or edit
values in its panel. Use the **GitHub token** control for Copilot and GitHub
repository access.

By default, the launcher includes saved API keys and tokens that the kit
supports. You don't need to enter them again. You can deselect optional
credentials to exclude them from a sandbox. Required credentials stay selected.
When using your own model provider, select a credential for that provider.

If you add a missing key or token in the launcher, it is included without a
separate selection step. If a required credential is missing when you select
**Run**, the launcher opens the missing credential's input so you can add it.

## Add a custom secret

Use a custom secret for a service outside the built-in provider list. This
option is available only for accounts with custom secrets enabled.

1. Open **Secrets** and, under **Add a secret**, select **Custom secret**.
2. Enter the hosts that may receive the credential.
3. Set the request header and value format, such as `Authorization` and
   `Bearer %s`, then enter the secret value.
4. Optionally, set an environment variable name for the credential.
5. Name the secret and select **Create secret**.

Expand the custom secret's row and copy its generated placeholder. Put the
placeholder wherever your client reads the token for this API. The sandbox proxy substitutes the real
value only for requests to the configured hosts. The value stays outside the
sandbox.

The launcher includes all your custom secrets when you create a sandbox. To
edit a custom secret, enter its value again; saved values can't be retrieved.
You can also remove custom secrets from the **Saved secrets** table.

## Manage secrets

The **Saved secrets** table on the **Secrets** page lists each secret's name,
type, compatible kits under **Works with**, and last update. Use the service's
secret ID to identify a saved provider credential. Select the edit icon to
replace its stored value. For a custom API, configure the client with the
[custom secret's placeholder](#add-a-custom-secret).

Do not put API keys or tokens in prompts or files inside the sandbox. Rotate or
revoke a credential at its provider when it is no longer needed.
