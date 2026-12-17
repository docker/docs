---
title: Docker Sandboxes CLI FAQ
linkTitle: FAQ
weight: 140
description: Answers about CLI network requirements, telemetry, host configuration, and local sandbox sessions.
keywords:
  - docker sandboxes
  - sbx
  - faq
  - telemetry
  - clipboard
  - image paste
  - allowlist
  - firewall
  - domains
  - proxy
schema:
  type: FAQPage
  name: Docker Sandboxes CLI FAQ
  about: sandboxes
aliases:
  - /ai/sandboxes/faq/
---

For questions about plans, accounts, and organization governance, see the
[Docker Sandboxes FAQ](/manuals/sandboxes/faq.md).

{{% question title="Which domains do I need to allow for Docker Sandboxes to work?" %}}

If your host is behind a firewall or proxy, allow the
[domains the CLI uses](install.md#network-requirements) for sign-in, image
pulls, and diagnostics. Cloud CLI operations also need the cloud API endpoint
listed there.

{{% /question %}}

{{% question title="What telemetry do the CLI and local daemon collect?" id="does-the-cli-collect-telemetry" %}}

The `sbx` CLI collects basic usage data about CLI invocations:

- Which command you ran
- Whether it succeeded or failed
- How long it took
- Your host operating system, including the macOS version or Windows version and
  build number. Linux OS versions are not collected.
- A unique ID for your machine
- Your Docker account ID, if you're signed in and the ID is available

The CLI collects this data whether or not you're signed in to Docker. When
you're not signed in, events aren't associated with a Docker account. Docker
also records the IP address the event was sent from.

CLI usage telemetry does not include your prompts or code.

The local daemon also collects usage events for the MCP gateway. These events
identify the sandbox by its UUID and include the agent category. When the
daemon records an event, it can associate the event with the signed-in Docker
account it has identified. Other fields vary by event type.

- Gateway startup attempts can include the static or dynamic tool mode, outcome,
  duration, and the number of configured servers. They can also include counts
  for servers that connected, failed to connect, or were awaiting authorization.
- Client connections can include the client category and protocol revision.
- Server connection attempts can include the server type, transport, source,
  authentication method, outcome, and duration.
- Tool calls, resource reads, and prompt requests can include the operation,
  duration, and outcome, including policy denials.

Gateway usage events omit sandbox names, user-defined server and tool names,
raw client names and versions, endpoint URLs, resource URIs, commands, headers,
credentials, tool arguments, prompt text, request and response contents, and
raw error messages. These events can include fixed gateway tool names such as
`mcp-find`.

To turn off usage analytics for the local CLI and daemon, including the MCP
gateway, save the [`telemetry.disabled`](configuration/settings.md#telemetrydisabled)
preference. The CLI uses it on the next invocation. Restart the daemon to
apply the setting there.

```console
$ sbx settings set telemetry.disabled true
$ sbx daemon restart
```

AI Governance audit records capture policy decisions and sandbox session
lifecycle events for governed users. If you opt out of usage analytics, audit
records continue to follow your organization's
[audit configuration](../ai-governance/organization/audit/_index.md).

{{% /question %}}

{{% question title="How can I identify a local sandbox from its shell?" %}}

In the shell where the agent runs, use `printenv IS_SANDBOX` to check for
the local sandbox runtime's marker. The value is `1` inside the sandbox.
Use `printenv SANDBOX_NAME` to see which sandbox you're working in.

{{% /question %}}

{{% question title="Why doesn't the sandbox use my user-level agent configuration?" %}}

Local sandboxes don't import your complete user-level agent configuration. Hooks,
settings, and other files under directories such as `~/.claude` remain on the
host. Project-level configuration in the working directory remains available
inside the sandbox.

Shared agent skills are the exception. Use `sbx skills add` to install skills
from a Git repository, or run `sbx skills import` to copy skills from supported
host directories. `sbx` keeps the skills in a persistent store shared with
sandboxes. See [Share agent skills](workflows/agent-skills.md) for repository
management, supported host directories, mount behavior, and per-sandbox
opt-out.

Keep project-specific skills and other agent configuration in the project
itself. This versions the configuration alongside the code. Don't use symlinks
to host paths because a sandboxed agent can't follow them outside the sandbox. See [Workspace isolation](/manuals/sandboxes/security/isolation.md#workspace-isolation).

{{% /question %}}

{{% question title="Can I paste images into an agent?" %}}

Image paste is off by default in local sandboxes. To paste a screenshot
into Claude Code or Codex with `Ctrl+V`, turn on
[`clipboard.imagePaste`](configuration/settings.md#clipboardimagepaste) on your host:

```console
$ sbx settings set clipboard.imagePaste true
```

{{% /question %}}

{{% question title="Which storage paths are used when running as root?" %}}

On Unix, running `sbx` as root uses the home directory registered for root in
the operating system and the default storage, credential, and daemon endpoint
locations under that home. Inherited overrides for these locations, including
`HOME`, `XDG_CONFIG_HOME`, `XDG_STATE_HOME`, `XDG_CACHE_HOME`,
`SANDBOXES_STORAGE_ROOT`, and `DOCKER_SANDBOXES_API`, are ignored. Commands run
as an ordinary user keep their existing paths and environment overrides.

Before upgrading, stop any older root daemon that uses custom storage. The
custom storage data is left untouched.

{{% /question %}}

{{% question title="Can I use Docker Sandboxes on headless Linux?" %}}

Yes. If a headless Linux host or WSL session has no running Secret Service,
the CLI uses a file protected by filesystem permissions. See
[Find the local secret store](configuration/credentials/local-secret-store.md)
for the storage path and how to use a keyring instead.

{{% /question %}}
