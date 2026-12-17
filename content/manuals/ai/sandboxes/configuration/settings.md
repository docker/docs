---
title: Docker Sandboxes settings
linkTitle: Settings
description: Configure Docker Sandboxes with sbx settings. View effective values, manage persistent overrides, and use environment variables for supported settings.
keywords: docker sandboxes, sbx, settings, configuration, environment variables, overrides
weight: 5
---

Use `sbx settings` to configure Docker Sandboxes on your host, including
clipboard access, kit sources, and defaults for sandbox creation. Settings
apply across your local sandboxes. For project-specific configuration, use
[environment files](environment-files.md).

The commands read and write settings through the local daemon, starting it if
necessary. Overrides persist across CLI invocations and daemon restarts.

## View settings

List settings with their effective value, type, source, and description:

```console
$ sbx settings ls
```

Long values and descriptions are truncated in the table. Use
`sbx settings ls --no-trunc` for complete text, or `sbx settings ls --json`
for JSON output. The JSON records also include defaults and environment
variable names where available.

To inspect one setting:

```console
$ sbx settings get clipboard.imagePaste
false
$ sbx settings get clipboard.imagePaste --json
```

By default, `get` prints only the effective value. Use `--json` or
`--format yaml` for the complete setting record, including the source and default.

## Change a setting

Set an override by passing the setting key and a value of the required type.
For example, allow sandboxed agents to read images from your host clipboard:

```console
$ sbx settings set clipboard.imagePaste true
```

For JSON values, quote the argument so your shell passes it intact. This
example permits kits from Docker Hub and your organization's GitHub repositories:

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/myorg/"]'
```

JSON arrays and objects replace the whole value. Include any entries you want
to keep.

Remove an override with `unset`:

```console
$ sbx settings unset clipboard.imagePaste
```

The setting falls back to its environment variable, if set, or its default.
Setting a value equal to its built-in default also removes the stored override.

### Value precedence

For each setting, the first available value wins:

1. The setting's environment variable, if it has one
1. A user override written with `sbx settings set`
1. A default from your organization's
   [settings policy](/manuals/ai/governance/organization/settings/_index.md), if it
   sets one
1. The built-in default

If your organization locks a setting, only the values its policy allows can
apply, whatever their source, and `sbx settings set` rejects any others.

The `SOURCE` column in `sbx settings ls` identifies the selected source as
`envvar`, `override`, `remote`, or `default`. A setting your organization
manages also shows `(managed)`, or `(locked)` if your organization locks it.
If an environment variable takes precedence,
`set` still updates the stored override and reports why the effective value
hasn't changed. `unset` removes only the stored override, not the environment
variable.

### When changes take effect

Most changes take effect within about five seconds. Settings marked `yes` in
the `RESTART` column require a daemon restart for existing daemon-side consumers:

```console
$ sbx daemon restart
```

The `set` and `unset` commands print a restart reminder when needed. Some
settings apply only when creating a sandbox: changing a template default or disk
size doesn't update existing sandboxes. Proxy settings have separate timing for
CLI requests, daemon traffic, and sandbox traffic. See
[When proxy changes take effect](upstream-proxy.md#when-changes-take-effect).

## Environment variables

Some settings have an environment variable equivalent, listed in the reference
entries below. These variables configure Docker Sandboxes on the host. They
don't set environment variables inside a sandbox.

The daemon inherits environment variables when it starts. Export a variable
before the first `sbx` command, or restart an existing daemon from the shell
where you set it. For example:

```console
$ export DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL=true
$ sbx daemon restart
$ sbx settings get tls.allowNegativeSerial
true
```

Changing your shell environment doesn't change the environment of a running
daemon, even for settings that normally take effect without a restart. To
return to a stored override or default, remove the variable and restart:

```console
$ unset DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL
$ sbx daemon restart
```

CLI operations that read settings locally use their own environment on each
invocation. Keep the CLI and daemon environments consistent when using these
variables. A persistent override with `sbx settings set` avoids needing to
export a variable in each shell.

### Migrate retired environment overrides

Docker Sandboxes v0.55 ignores the environment overrides in the following table.
Before upgrading, save any values you need with `sbx settings set`. For example,
in a Bash or Zsh shell where the variable is still set:

```console
$ sbx settings set clipboard.imagePaste "$DOCKER_SANDBOXES_CLIPBOARD_IMAGE_PASTE"
```

Quote the value to preserve JSON arrays and objects as one argument. Remove the
retired exports from your shell startup files or service configuration after
saving their values.

| Retired environment variable | Setting key |
| --- | --- |
| `DOCKER_SANDBOXES_CLIPBOARD_IMAGE_PASTE` | `clipboard.imagePaste` |
| `DOCKER_SANDBOXES_KIT_ALLOWED_SOURCES` | `kit.allowedSources` |
| `DOCKER_SANDBOXES_KIT_ALLOW_LOCAL` | `kit.allowLocalKits` |
| `DOCKER_SANDBOXES_KIT_IGNORE_TLOG` | `kit.ignoreTransparencyLog` |
| `DOCKER_SANDBOXES_KIT_REQUIRE_SIGNATURE` | `kit.requireSignature` |
| `DOCKER_SANDBOXES_KIT_TRUSTED_SIGNERS` | `kit.trustedSigners` |
| `DOCKER_SANDBOXES_MODEL_PROVIDERS` | `model.providers` |
| `DOCKER_SANDBOXES_SSH_AUTO_CREATE` | `ssh.autoCreate` |
| `DOCKER_SANDBOXES_SSH_DEFAULT_AGENT` | `ssh.defaultAgent` |
| `DOCKER_SANDBOXES_SSH_DEFAULT_TEMPLATE` | `ssh.defaultTemplate` |
| `DOCKER_SANDBOXES_SSH_WORKSPACE_ROOT` | `ssh.workspaceRoot` |
{aria-label="Retired environment variables and replacement setting keys"}

Preserve any kit source restrictions, trusted signers, and signature
requirements before upgrading. Without saved settings or administrator policy,
local kits are allowed and signatures are optional. Administrator constraints
remain in effect.

Restart the daemon after changing SSH settings with `sbx daemon restart`.
Other supported environment bindings are unchanged.

## Settings reference

Each entry lists its built-in default, before overrides. An environment
variable appears only when the setting has a direct equivalent. Use
`sbx settings ls` to inspect the values supported by your installed version.

### Agents and host access

#### browser.enabled {.wrap-anywhere}

{{< setting-metadata type="boolean" default="true" >}}

Set this to `false` to prevent sandboxed processes from opening URLs in your
host browser:

```console
$ sbx settings set browser.enabled false
```

This also prevents in-sandbox OAuth logins that redirect to localhost.

#### clipboard.imagePaste {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on to paste screenshots and other host clipboard images into agents
such as Claude Code and Codex with `Ctrl+V`. Text paste doesn't need this setting.

```console
$ sbx settings set clipboard.imagePaste true
```

This grants sandboxed processes access to host clipboard images. The change
applies to running sandboxes without recreating them. Set it to `false` to
withdraw that access. See [image paste](../faq.md#can-i-paste-images-into-an-agent)
for supported behavior.

#### clipboard.textCopy {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on from your host to let processes in local sandboxes copy text to
your host clipboard.

```console
$ sbx settings set clipboard.textCopy true
```

Run this example from your host with a sandbox that includes the `xclip`
command Docker Sandboxes provides. On Linux, the host also needs a graphical
session and a clipboard tool such as `wl-copy` for Wayland or `xclip` for X11.

```console
$ sbx exec --tty my-sandbox sh -c 'printf "%s" "Hello from sandbox" | xclip -selection clipboard'
```

Paste into a host application to verify that the command copied the text.
Changes apply to running sandboxes within a few seconds. Set the value to
`false` to block further writes. See
[host clipboard isolation](../security/isolation.md#host-clipboard) for how
this setting relates to copying and pasting in your terminal.

#### claude.chrome {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on to let sandboxed Claude Code access host browser tabs through
Claude in Chrome:

```console
$ sbx settings set claude.chrome true
```

Changes apply to new browser connections from running sandboxes. Set it to
`false` to block further connections; established connections stay active until
you end the Claude browser sessions. See
[Claude in Chrome](../agents/claude-code.md#claude-in-chrome) for authentication
requirements and setup.

#### claude.remoteControl {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on before using Claude Code's `/remote-control` command inside a
sandbox:

```console
$ sbx settings set claude.remoteControl true
```

Docker Sandboxes keeps Remote Control environment and session credentials on
the host. The sandbox receives placeholders, and the proxy supplies the real
credentials only for the environment or session they belong to while this
setting is enabled. Remotely supplied environment variables and MCP
configuration aren't passed into the sandbox.

Set this to `false` to stop the proxy from supplying Remote Control credentials.
Changes apply to requests from running sandboxes. See
[Claude Code remote control](../agents/claude-code.md#remote-control).

#### env.rememberHostCommands {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Use this when you repeatedly run a trusted environment file and want to
approve its host commands once, until those commands change:

```console
$ sbx settings set env.rememberHostCommands true
```

The first approval is still required. Commands run on your host with your
permissions, outside the sandbox. Leave the setting at `false` to require
approval on every invocation, or use `--force` to approve only one
invocation. See [environment lifecycle commands](environment-files.md#lifecycle).

#### mounts.allowSensitiveState {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Local sandboxes reject host mounts whose resolved paths overlap Docker Sandboxes
configuration, state, or filesystem credential directories. This includes
read-only mounts and broad workspaces, such as a home directory that contains
protected directories.

Protected paths include the directory that contains `credentials.yaml`, where
`sbx` stores [credential bindings](credentials.md#credential-bindings).
On macOS and Linux, this directory is `~/.config/sbx`, or
`$XDG_CONFIG_HOME/sbx` if you set `XDG_CONFIG_HOME`. On Windows, it's
`%APPDATA%\sbx`.

For example, `sbx` rejects a mount of `~/.config` if it contains the protected
`sbx` directory. Mount only the subdirectory you need, such as `~/.config/nvim`.

If you intend to grant access to a protected directory, enable the setting
before creating the sandbox, adding the mount, or introducing a protected
mount through a kit change:

```console
$ sbx settings set mounts.allowSensitiveState true
```

[Organization filesystem policy](../../governance/organization/policies/filesystem.md)
still applies and can block a mount even when this setting is enabled.
Enabling this setting can expose sensitive host data to sandboxed processes.

Set it to `false` to block further mounts that overlap protected directories:

```console
$ sbx settings set mounts.allowSensitiveState false
```

Disabling the setting doesn't revoke access through mounts already admitted.
Remove those mounts or remove the sandbox to withdraw that access. Creating or
recreating a sandbox with protected mounts requires the setting to be enabled
again.

#### sandbox.fuse {.wrap-anywhere}

{{< setting-metadata type="boolean" default="true" >}}

Expose `/dev/fuse` and grant the `SYS_ADMIN` capability so processes can mount
FUSE filesystems in local sandboxes. Set this to `false` to disable FUSE access
for sandboxes you create:

```console
$ sbx settings set sandbox.fuse false
```

Changes apply only to newly created sandboxes. Existing sandboxes retain their
FUSE configuration, including after restarts. To disable access for one sandbox,
set [`sandboxOptions.fuse`](environment-files.md#sandboxoptions) to `false`
in its environment file. When this setting is `false`, environment files cannot
enable FUSE access. Cloud sandboxes do not support FUSE.

#### ssh.agentForwardingEnabled {.wrap-anywhere}

{{< setting-metadata type="boolean" default="true" >}}

Set this to `false` when sandboxes should not be able to request signatures
from your host SSH agent, including for Git authentication and commit signing:

```console
$ sbx settings set ssh.agentForwardingEnabled false
$ sbx daemon restart
```

Restarting the daemon applies the change to existing forwarders. When forwarding
is enabled, the private keys remain on the host, but sandboxed processes can
ask the agent to use them. See [SSH agent credentials](credentials.md#ssh-agent).

#### ssh.agentSocketPath {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

Use a fixed path when every sandbox should use the same host SSH agent, such
as a password manager's agent, regardless of which shell starts the sandbox:

```console
$ sbx settings set ssh.agentSocketPath "$SSH_AUTH_SOCK"
$ sbx daemon restart
```

Run this from a shell whose `SSH_AUTH_SOCK` points to the intended agent. The
command stores that path, not a reference to the variable.

When this setting is empty, Docker Sandboxes uses the `SSH_AUTH_SOCK` value
supplied by each client. On Windows, if `SSH_AUTH_SOCK` is also unset, it uses
the `\\.\pipe\openssh-ssh-agent` named pipe. This works with Windows OpenSSH
and with 1Password's SSH agent when it provides that pipe. The host agent must
be running. Set `SSH_AUTH_SOCK` or configure `ssh.agentSocketPath` to use a
different agent.

Remove the fixed path with `sbx settings unset ssh.agentSocketPath` and restart
the daemon to update existing forwarders.

### Clone-mode Git remote

#### clone.originFromSource {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Set this to `true` on the host to point `origin` in local clone-mode sandboxes
at the read-only host repository at `/run/sandbox/source`:

```console
$ sbx settings set clone.originFromSource true
```

By default, the sandbox inherits the host's `origin` URL. This setting changes
only `origin`; other propagated remotes stay unchanged. Inside the sandbox,
`git fetch origin` retrieves committed host changes for you to merge or rebase.
The sandbox can't push to the read-only host repository.

Changes apply the next time the sandbox starts. Set this to `false` and restart
the sandbox to restore the inherited host `origin` URL. This setting has no
environment variable override.

#### clone.legacyTcpRemote {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Set this to `true` only for Git clients that ignore the remote's `uploadpack`
setting and cannot use the default daemon socket transport:

```console
$ sbx settings set clone.legacyTcpRemote true
```

Changes take effect the next time the sandbox starts. This setting has no
environment variable override and is excluded from `sbx settings ls`. Use
`sbx settings get clone.legacyTcpRemote` to inspect its value.

The TCP compatibility mode exposes the repository and its history through an
unauthenticated localhost Git port that other local accounts on the host can
access. Leave this at `false` to use the daemon socket. See
[Sandbox remote behavior](../workflows/git.md#sandbox-remote-behavior).

### Images and storage

#### platform.images.registryMirror {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

Use this when your organization routes Docker Hub pulls through a registry
mirror. Specify a host, optionally with a port and path prefix, without a URL
scheme:

```console
$ sbx settings set platform.images.registryMirror registry.example.com/docker-remote
```

The mirror applies to template and kit references that resolve to Docker Hub.
References to other registries stay unchanged. An empty value disables
mirroring.

A bare, non-loopback host can also configure Docker pulls inside sandboxes
created after the change. A mirror with a path prefix doesn't configure those
pulls. See [registry mirrors](registry-mirror.md) for authentication, certificate
requirements, and how to apply changes to existing sandboxes.

#### platform.images.useDHI {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on to use Docker Hardened Image variants when creating sandboxes
with default agent templates:

```console
$ sbx settings set platform.images.useDHI true
```

For example, the default template `docker/sandbox-templates:claude-code-docker`
becomes `dhi/sbx-templates:claude-code-docker`. The image tag stays the same.
An explicit `--template` or a custom kit image takes precedence.

Existing sandboxes keep their template. Create a sandbox after changing the
setting to use the selected image variant.

#### sandbox.disk.dockerVolume {.wrap-anywhere}

{{< setting-metadata type="string" default="10g" >}}

Increase this default if sandboxes need more room for Docker images,
containers, and volumes under `/var/lib/docker`. The minimum is 512 MiB:

```console
$ sbx settings set sandbox.disk.dockerVolume 20g
```

The size applies when creating a sandbox. It doesn't resize existing volumes
or increase the size of the sandbox workspace.

To choose a size for one sandbox without changing the default:

```console
$ DOCKER_SANDBOXES_DOCKER_SIZE=30g sbx create claude ~/my-project
```

This variable applies to that creation command. It doesn't change the value
reported by `sbx settings get sandbox.disk.dockerVolume`.

### Kits

#### kit.allowedSources {.wrap-anywhere}

{{< setting-metadata type="JSON" default="[\"docker.io/\"]" >}}

Add a publisher here before installing its kits from a remote registry or Git
repository. The value replaces the entire allowlist, so retain any sources you
still need:

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/myorg/"]'
```

Prefixes match on a path-segment boundary: `github.com/myorg/` permits that
organization's repositories, but not `github.com/myorg-other/`. The value
`["*"]` permits any remote source. Local directories and ZIP files are controlled
by [kit.allowLocalKits](#kitallowlocalkits).

See [restrict kit sources](../customize/use-kits.md#restrict-kit-sources) for source
formats and examples.

#### kit.allowLocalKits {.wrap-anywhere}

{{< setting-metadata type="boolean" default="true" >}}

Set this to `false` to require kits to come from a remote source instead of a
local directory or ZIP file:

```console
$ sbx settings set kit.allowLocalKits false
```

Remote sources must still satisfy [kit.allowedSources](#kitallowedsources).
Keep this enabled while developing kits locally. Allowing local kits doesn't
exempt them from signature requirements when
[kit.requireSignature](#kitrequiresignature) is enabled.

#### kit.requireSignature {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on to reject unsigned kits and kits whose signatures don't match
your trusted signers. Configure [kit.trustedSigners](#kittrustedsigners) first,
then require signatures:

```console
$ sbx settings set kit.requireSignature true
```

The check applies when installing kits from local directories, Git, or OCI
registries. ZIP kits can't carry verifiable signatures and are rejected.

A signature covers the kit's `spec.yaml` and `files/` content. It doesn't pin
image tags or verify downloads performed by the kit's commands. See
[sign and verify kits](../customize/kits-v2.md#sign-and-verify-kits).

#### kit.trustedSigners {.wrap-anywhere}

{{< setting-metadata type="JSON" default="Docker employee identities" >}}

Set the identities or public keys whose kit signatures you trust. The value is
a JSON array. Each entry describes either a keyless signer or a public key, and
a signature can match any entry.

For a keyless signer, specify both the identity and its OpenID Connect issuer:

```console
$ sbx settings set kit.trustedSigners \
    '[{"identity":"release-bot@example.com","issuer":"https://accounts.google.com"}]'
```

For a public key:

```console
$ sbx settings set kit.trustedSigners '[{"key":"/path/to/cosign.pub"}]'
```

Each command replaces the whole list. To trust both, include both objects in
one array. The default policy trusts Docker employee identities ending in
`@docker.com`, attested by Google's issuer. Setting trusted signers alone
doesn't require signatures: also enable
[kit.requireSignature](#kitrequiresignature).

#### kit.ignoreTransparencyLog {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Use this for private kits whose keyless signatures were created with
`--tlog-upload=false`, so verification doesn't require a public Rekor
transparency log entry:

```console
$ sbx settings set kit.ignoreTransparencyLog true
```

Signature and signer verification still apply. These signatures must provide a
timestamp from a timestamp authority instead of a transparency log timestamp.
Leave this at `false` when your signing workflow uses the public transparency
log. It has no effect on signatures verified with a public key.

### Credential transport

#### secret.allowPlaintextHTTP {.wrap-anywhere}

{{< setting-metadata type="string" default="none" >}}

Control whether the proxy can inject host credentials into plaintext HTTP
requests from local sandboxes.

- `none` (default) limits injection to HTTPS.
- `localhost` also permits injection over HTTP to `localhost` and
  `host.docker.internal`. Use one of these hostnames in the HTTP URL.
  Plaintext HTTP requests to loopback IP addresses are outside this mode.
- `all` also permits injection over HTTP to any host that matches the
  credential's rules and passes network policy.

For example, permit injection for a local service that uses HTTP.

```console
$ sbx settings set secret.allowPlaintextHTTP localhost
```

Anyone who can observe the plaintext HTTP request, including an upstream proxy
on its route, can read the credential. Use the narrowest mode your service
needs. For requests from a sandbox, the proxy requires HTTPS to inject registry
credentials and Docker sign-in tokens in every mode. Managed OAuth token
exchanges also require HTTPS.

Changes apply to running local sandboxes without a restart. To restore
HTTPS-only injection, set the value to `none` or run
`sbx settings unset secret.allowPlaintextHTTP`. For more on allowed requests,
see [how credential injection works](credentials.md#how-credential-injection-works).

### Custom secrets

#### secret.custom.defaultHeaders {.wrap-anywhere}

{{< setting-metadata type="JSON"
  default="[\"Authorization\",\"X-Api-Key\",\"Api-Key\",\"X-Auth-Token\",\"Private-Token\",\"X-Goog-Api-Key\",\"DD-API-KEY\"]" >}}

Choose the request headers into which the proxy substitutes local custom
secrets stored without explicit header bindings. The value is a JSON array of
HTTP header names. For example, restrict these secrets to `Authorization`:

```console
$ sbx settings set secret.custom.defaultHeaders '["Authorization"]'
```

The array replaces the whole list. Set it to `[]` to require explicit
`sbx secret set-custom --header` bindings: secrets that follow the defaults
aren't substituted into any header. Explicit bindings and cloud custom secrets
aren't affected. See [choose request headers](credentials.md#choose-request-headers)
for binding commands and headers the proxy rejects.

Changes apply to existing local sandboxes without a restart. If the setting
can't be read or contains an invalid list, secrets that depend on it aren't
substituted until a valid setting can be read again.

### Model server

#### model.server.enabled {.wrap-anywhere}

{{< setting-metadata type="boolean" default="true" >}}

Set this to `false` to turn off the bundled model service and skip its runtime
download. Changes require a daemon restart. This setting has no environment
variable override.

See [Disable the bundled service](models.md#disable-the-bundled-service) for
commands and how this affects your model choices.

### MCP gateway

#### mcp.forceLocalGateway {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Set this to `true` to use the local MCP gateway when your account would
otherwise use the SaaS gateway:

```console
$ sbx settings set mcp.forceLocalGateway true
$ sbx daemon restart
```

The daemon caches its gateway selection, so a restart is required after changing
this setting. It doesn't override a gateway selected by organization governance.
Set it back to `false` and restart to return to automatic selection. See
[MCP gateway](../mcp-gateway.md) for server registration and agent setup.

### Daemon logging

These settings control rotation of `daemon.log`, not logs written by the CLI
or processes inside a sandbox. Changes take effect after `sbx daemon restart`.
The backup count and age limits apply together: a rotated log is removed when
it exceeds either limit.

#### daemon.log.maxSizeMB {.wrap-anywhere}

{{< setting-metadata type="integer" default="50" >}}

Set the size in MB at which the daemon log rotates. The minimum is `1`:

```console
$ sbx settings set daemon.log.maxSizeMB 100
$ sbx daemon restart
```

#### daemon.log.maxBackups {.wrap-anywhere}

{{< setting-metadata type="integer" default="3" >}}

Set the maximum number of rotated daemon logs to keep. The value must be zero
or greater. A value of `0` removes the count limit, but the age limit still
applies:

```console
$ sbx settings set daemon.log.maxBackups 5
$ sbx daemon restart
```

#### daemon.log.maxAgeDays {.wrap-anywhere}

{{< setting-metadata type="integer" default="0" >}}

Set how many days to keep rotated daemon logs, from `0` to `3650`. A value of
`0` removes the age limit, but the backup count limit still applies:

```console
$ sbx settings set daemon.log.maxAgeDays 30
$ sbx daemon restart
```

### Telemetry

#### telemetry.disabled {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Set this to `true` to persistently disable telemetry for the local CLI and
daemon:

```console
$ sbx settings set telemetry.disabled true
$ sbx daemon restart
```

The next CLI invocation uses the saved preference. A running daemon keeps its
previous telemetry setting until you restart it.

See [telemetry collection](../faq.md#does-the-cli-collect-telemetry)
for what the CLI collects.

### Diagnostics

#### diagnostics.autoUpload {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

Choose whether Docker Sandboxes may automatically upload diagnostic bundles
after eligible daemon errors:

- `yes`: Consent to automatic uploads.
- `no`: Decline automatic uploads and suppress further consent prompts.
- Empty string: No recorded decision. Docker Sandboxes may prompt for consent,
  but doesn't automatically upload without it.

For example, decline automatic uploads:

```console
$ sbx settings set diagnostics.autoUpload no
```

Use `sbx settings unset diagnostics.autoUpload` to clear the decision. Read
[automatic diagnostics uploads](../troubleshooting.md#enable-automatic-diagnostics-uploads)
for what bundles contain before opting in. This controls automatic uploads,
not an explicit `sbx diagnose --upload` request.

#### diagnostics.autoUploadErrorCooldownInDays {.wrap-anywhere}

{{< setting-metadata type="integer" default="1" >}}

Increase this value to upload automatic diagnostic bundles less frequently.
For example, allow at most one automatic upload per seven days:

```console
$ sbx settings set diagnostics.autoUploadErrorCooldownInDays 7
```

The cooldown applies across all eligible errors, not separately to each error
type. Values below one are treated as one day. This setting doesn't grant
upload consent: [diagnostics.autoUpload](#diagnosticsautoupload) must be `yes`.

### Outbound connections

#### egress.stalledConnectionTimeoutSeconds {.wrap-anywhere}

{{< setting-metadata type="integer" default="30" >}}

Set how many seconds an outbound TCP connection from a local sandbox can go
without the remote end acknowledging data before the connection closes. This
bounds how long a connection stranded by a host network change, such as a VPN
connecting, can hang.

Use a value from `0` to `3600`. Set `0` to disable the timeout. For example,
increase the timeout to tolerate longer network interruptions:

```console
$ sbx settings set egress.stalledConnectionTimeoutSeconds 90
$ sbx daemon restart
```

Changes apply to sandboxes created after the change. For existing sandboxes,
restart the daemon to rebuild their network proxies with the updated value.

A network outage longer than the timeout can close long-lived connections,
including streams and uploads. On Linux, the timeout also closes a connection
if the remote end stops reading data for longer than the timeout. Increase the
value or disable the timeout if you need connections to survive these pauses.

### Upstream proxies and TLS

Upstream proxy support is experimental. Use these settings to control how
outbound traffic reaches the network. See [upstream proxies](upstream-proxy.md)
for setup and [when changes take effect](upstream-proxy.md#when-changes-take-effect).

The standard `HTTP_PROXY`, `HTTPS_PROXY`, and `NO_PROXY` variables and their
lowercase forms are fallbacks for proxy selection, not direct overrides of the
`proxy` and `no_proxy` settings.

#### proxy {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

Set a shared upstream proxy when both sandbox traffic and host-side Docker
Sandboxes traffic should pass through it:

```console
$ sbx settings set proxy http://proxy.corp:3128
$ sbx daemon restart
```

The value can be an HTTP, HTTPS, or SOCKS5 proxy URL, a PAC source, `system` to
use the operating system's proxy, or `direct` to bypass upstream proxies. An
empty value falls back to the standard proxy environment variables and then the
operating system's proxy settings.

The scope-specific settings below take precedence over this shared value.
See [proxy value formats](upstream-proxy.md#set-a-proxy-manually) and
[proxy precedence](upstream-proxy.md#precedence).

#### proxy.sandbox {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string"
  env="DOCKER_SANDBOXES_PROXY" >}}

Use this when traffic from inside sandboxes needs a different route from the
daemon and CLI. For example, send sandbox traffic through a SOCKS5 proxy:

```console
$ sbx settings set proxy.sandbox socks5h://proxy.corp:1080
$ sbx daemon restart
```

With `socks5h://`, the proxy resolves destination names. Use `direct` to bypass
the shared proxy for sandbox traffic, or unset this setting to inherit `proxy`.
It doesn't affect daemon traffic. Sandboxes created after the change use the
updated value; existing sandbox proxies require a daemon restart.

#### proxy.daemon {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

Use this to route the daemon's requests, such as image pulls, separately from
sandbox traffic. Host CLI connections, including connections to cloud sandboxes,
also use this scope. See [traffic scopes](upstream-proxy.md).

For example, keep a shared proxy for sandbox traffic while letting the daemon
connect directly:

```console
$ sbx settings set proxy.daemon direct
$ sbx daemon restart
```

Unset this setting to inherit `proxy`. Supported CLI requests use changes on
the next invocation; the daemon's own requests require a restart.

#### proxy.sshDirect {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Set this to `true` to bypass the upstream proxy for cloud SSH connections.
Other host CLI requests keep using the configured proxy. Changes apply on the
next SSH connection without a daemon restart. For setup, see
[Cloud SSH](upstream-proxy.md#cloud-ssh).

#### no_proxy {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

List destinations that should bypass the selected upstream proxy. Use a
comma-separated string of hosts, domain suffixes, IP addresses, or CIDR ranges:

```console
$ sbx settings set no_proxy "registry.internal,10.0.0.0/8"
$ sbx daemon restart
```

This shared list applies to sandbox and daemon traffic unless a scope-specific
list replaces it. A value of `*` bypasses the upstream proxy for all destinations.
Proxy exclusions don't grant network access: sandbox requests must still pass
network policy. For how network policy is set, see
[Sandbox governance](../../governance/_index.md).

#### no_proxy.sandbox {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string"
  env="DOCKER_SANDBOXES_NO_PROXY" >}}

Use this when only sandbox traffic should bypass the upstream proxy for a set
of destinations. For example, connect directly to cluster services:

```console
$ sbx settings set no_proxy.sandbox "*.svc.cluster.local"
$ sbx daemon restart
```

A non-empty value replaces the shared `no_proxy` list for sandbox traffic; it
doesn't append to it. Include any shared exclusions that sandboxes still need.
Unset it to inherit `no_proxy` again. Existing sandbox proxies require a daemon
restart.

#### no_proxy.daemon {.wrap-anywhere}

{{< setting-metadata type="string" default="Empty string" >}}

Use this when the daemon and supported CLI requests need different proxy
exclusions from sandbox traffic. For example, pull images directly from an
internal registry:

```console
$ sbx settings set no_proxy.daemon "registry.internal"
$ sbx daemon restart
```

A non-empty value replaces the shared `no_proxy` list for this scope. It doesn't
change sandbox exclusions. Unset it to inherit `no_proxy` again. Supported CLI
requests use changes on the next invocation; daemon requests require a restart.

#### proxy.integratedAuth {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false" >}}

Turn this on when a corporate proxy requires NTLM or Kerberos authentication
using your Windows sign-in identity:

```console
$ sbx settings set proxy.integratedAuth true
$ sbx daemon restart
```

It applies to both sandbox and daemon proxy traffic. Authentication happens on
the host, so the Windows credentials don't enter the sandbox. It has no effect
on macOS or Linux. For cross-platform authentication with credentials in a
proxy URL, see [proxy authentication](upstream-proxy.md#authentication).

#### tls.allowNegativeSerial {.wrap-anywhere}

{{< setting-metadata type="boolean" default="false"
  env="DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL" >}}

Use this compatibility setting when HTTPS requests fail with
`x509: negative serial number` because a TLS-inspecting proxy issues
certificates with negative serial numbers:

```console
$ sbx settings set tls.allowNegativeSerial true
$ sbx daemon restart
```

It relaxes certificate validation to accept those serial numbers. It doesn't
make an untrusted certificate authority trusted or resolve other certificate
errors. For an untrusted internal CA, see
[certificate troubleshooting](../troubleshooting.md#api-calls-fail-with-a-certificate-error).

#### tls.postQuantumKeyExchange {.wrap-anywhere}

{{< setting-metadata type="boolean" default="true" >}}

Set this to `false` if a firewall or TLS-inspecting proxy drops or stalls
Docker Sandboxes HTTPS connections because it can't handle post-quantum key
exchange:

```console
$ sbx settings set tls.postQuantumKeyExchange false
$ sbx daemon restart
```

This disables post-quantum key exchange for TLS connections made by the host
CLI and daemon. Changes apply on the next CLI invocation and require a daemon
restart. Set it back to `true` and restart the daemon to restore the default.

### Shared agent skills

Shared agent skills are experimental.

#### skills.defaultMode {.wrap-anywhere}

{{< setting-metadata type="string" default="readonly" >}}

Choose how future sandboxes use the shared agent skills store when you omit
`--skills`:

- `readonly`: Agents can read shared skills but can't change the store.
- `readwrite`: Agents can read and modify skills used by other sandboxes.
- `off`: Don't mount the shared store.

For example, omit the shared store by default:

```console
$ sbx settings set skills.defaultMode off
```

An explicit `--skills` value or environment-file `skills` value overrides this
default. Existing sandboxes retain their mounts: recreate them to change their
access mode. See [share agent skills](../workflows/agent-skills.md) for setup
and the consequences of sharing a writable store.

## Command reference

### sbx settings ls

List settings. Alias: `sbx settings list`.

Use `--json` for complete records as JSON, or `--no-trunc` for full text. These
options are mutually exclusive.

### sbx settings get \<KEY\>

Print one effective value.

Use `--json` for the complete setting record.

### sbx settings set \<KEY\> \<VALUE\>

Write a user override.

Values are parsed as `bool`, `int`, `float`, `string`, or `json`, according to
the setting's type.

### sbx settings unset \<KEY\>

Remove a user override.

Use `sbx settings <COMMAND> --help` for command help.
