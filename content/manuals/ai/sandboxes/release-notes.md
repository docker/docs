---
title: Docker Sandboxes release notes
linkTitle: Release notes
description: New features, bug fixes, and changes in Docker Sandboxes
keywords: docker sandboxes, sbx, release notes, changelog
weight: 150
toc_min: 1
toc_max: 2
tags:
  - Release notes
---

This page lists changes in recent stable releases of Docker Sandboxes. For
the full release history, including pre-releases and downloads, see the
[Docker Sandboxes releases on GitHub](https://github.com/docker/sbx-releases/releases).

<!-- BEGIN GENERATED RELEASES -->

## 0.56.0

{{< release-date date="2026-12-09" >}}

[GitHub release](https://github.com/docker/sbx-releases/releases/tag/v0.56.0)

### Deprecation Notice

- `sbx kit add` is being deprecated. In the future, you will only be able to add kits when creating sandboxes.

### What's New

#### CLI

- `sbx create` and `sbx run` now warn and ask for confirmation before using a directory across the Windows/WSL boundary, such as a `\\wsl.localhost` path with sbx.exe or `/mnt/c` with sbx in WSL, and refuse when no terminal can answer.

#### Bug Fixes

- Removing an image that a sandbox, container, or child image still depends on now fails with a clear "in use" message instead of a generic error.
- Starting a sandbox now restores its network proxy after a proxy setup failure has been repaired, instead of requiring a daemon restart.
- Creating a sandbox on a Linux host whose `/dev/kvm` is missing or not accessible now explains how to enable KVM instead of reporting a generic container failure.
- sbx makes far fewer feature-flag requests to Docker Hub and backs off when rate limited, so hosts behind a shared IP address no longer get 429 errors.
- When a kit startup command exits with an error, the daemon API now answers the sandbox start with HTTP 422 instead of 500.
- The cleanup hint after a failed `sbx --cloud env create` keeps a custom `--cloud-api-url` and `--app-name`.
- `sbx settings get` and `sbx settings set` now prompt you to sign in, instead of failing with a service-unavailable error, when administrator settings require a Docker sign-in.
- With `platform.images.registryMirror` set, building a local kit with host docker pulls the kit frontend and the Docker Hub images the kit builds on through the mirror, authenticated with your docker login.
- Sandboxes now use the host's time zone by name, in the agent session and in `sbx exec`, so local time stays correct across daylight-saving changes. Re-create an existing sandbox to apply it to `sbx exec` without a TTY.
- When a sandbox can't be loaded, sbx now suggests removing it with `sbx rm --force` or reporting it with `sbx diagnose --upload`, instead of pointing to the daemon logs.
- The daemon no longer starts with `GODEBUG=http2debug`, which logged HTTP/2 headers including credentials, or `httpmuxgo121=1`, which broke daemon routes, when either is set in the shell that starts it.
- The daemon no longer fails to create sandboxes when started with `GODEBUG=http2client=0` or `http2server=0`; it ignores those settings and logs a warning.
- When two `sbx --cloud` commands create your Docker governance network policy at once, the CLI now keeps one and removes the identical copy, instead of refusing every later policy edit.
- Kits that declare a TOML credential file, such as devin, now get it written as TOML instead of JSON.
- Audit and analytics records are now attributed to the Docker user signed in when the daemon or CLI knew about them at capture time, rather than to whoever happens to be signed in when the record is later uploaded, and events recorded while signed out now upload honestly labeled anonymous instead of waiting to be claimed by whoever signs in next.
- `sbx diagnose` warns when sbx runs as root, where a sandbox with a workspace cannot start.
- The cleanup command suggested after a failed `sbx --cloud env create` asks for an `--env-args-file` given through process substitution instead of repeating a path that no longer opens.
- On Windows, `sbx login` and `sbx secret` now work over SSH by storing credentials on disk when Windows Credential Manager is unavailable; these credentials are separate from those in the desktop session.
- `sbx secret set` now warns when a secret is saved for a sandbox name that has no sandbox.
- The cleanup command suggested after a failed `sbx --cloud env create` now repeats `--env-args-file` and names each `--env-arg` for you to fill in, so it no longer stops on a required argument.
- `sbx` now reports that you are signed out, and `sbx login` and `sbx logout` explain how to recover, when macOS Keychain refuses to remove a Docker sign-in that Docker has rejected.
- When a saved port fails to bind on a non-interactive `sbx run` or `sbx exec`, the error now suggests an interactive `sbx run --name` and `sbx port unpublish` command for that binding.

#### Other

- `sbx mcp add --sandbox-identity-headers` makes each sandbox's MCP gateway send `X-SBX-Sandbox-ID` and `X-SBX-Sandbox-Name`, so a remote MCP server can tell which sandbox is calling.
- `sbx --cloud` messages about your Docker governance policy now link to https://app.docker.com, where you can change it.
- Sandboxes now set `WORKSPACE_DIR`, `SANDBOX_NAME`, `SANDBOX_ID` and `IS_SANDBOX` themselves, ignoring values from a kit or `--env`, and kits can read them through `${{ kit.env.NAME }}`.
- `sbx --cloud` commands move an enabled account's cloud network policy into its Docker governance policy.
- On an account whose cloud network policy is managed by Docker governance, `sbx --cloud policy` now edits that policy.
- On an account whose cloud network policy is managed by Docker governance, `--allow-network` and `--deny-network` on `sbx --cloud create` and `sbx --cloud run` now apply when the sandbox is created.
- Kit block volumes now belong to the sandbox name and survive `sbx rm`; list them with `sbx volume ls` and remove them with `sbx volume rm`.
- When a sandbox sends a custom secret's placeholder only in headers the secret is not bound to, the proxy now refuses the request with a 403 that names each such placeholder and header and gives the `sbx secret set-custom --header` command that binds it, instead of sending the placeholder upstream unsubstituted.
- sbx now warns when it starts the daemon, and in `sbx secret ls`, about custom secrets stored before v0.55.0 that name no header, and shows the `sbx secret set-custom --header` command that binds them.
- Add the `secret.allowPlaintextHTTP` setting so host credentials can be injected into plaintext HTTP requests to `localhost` and `host.docker.internal` (`localhost`) or to any host (`all`); the default keeps HTTPS only.
- On accounts whose network policy is in Docker governance, `sbx --cloud policy allow|deny|rm network --sandbox` now edits the rules of a cloud sandbox created with this version of sbx.
- Fixes a daemon restart regression that can remove existing sandboxes when legacy network allocations collide with saved subnets.
- Allow `cdn.alpinelinux.org` in the default Balanced network policy so `apk add` works on Alpine 3.25 images.

## 0.55.2

{{< release-date date="2026-12-08" >}}

[GitHub release](https://github.com/docker/sbx-releases/releases/tag/v0.55.2)

### Highlights

Fixes a daemon restart regression that could remove existing sandboxes, and lets `apk add` work on Alpine 3.25 images under the default Balanced policy.

### What's New

#### Bug Fixes

- Fixes a daemon restart regression that can remove existing sandboxes when legacy network allocations collide with saved subnets.

### Additional changes

#### Bug Fixes

- Allow `cdn.alpinelinux.org` in the default Balanced network policy so `apk add` works on Alpine 3.25 images.

## 0.55.0

{{< release-date date="2026-11-30" >}}

[GitHub release](https://github.com/docker/sbx-releases/releases/tag/v0.55.0)

### Highlights

Docker Sandboxes v0.55.0 lets you preview and prune unused local images, fetch commits from your host into a clone-mode sandbox, and stream daemon logs. This release also strengthens credential and workspace protections, improves GPU and guest page-size support on arm64 Linux, and supports additional Windows workspaces on mapped SMB drives. Cloud network policy is managed through Docker governance.

### Breaking changes and upgrade actions

#### Save settings previously set through environment variables

Version 0.55 stops reading the environment variables listed below. Before upgrading, use `sbx settings set <key> <value>` to save each override you rely on.

| Old environment variable | `sbx settings` key |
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

Run `sbx daemon restart` after changing SSH settings.

For example, if you use an environment variable to require signed kits, run `sbx settings set kit.requireSignature true` before upgrading. Without a saved setting or administrator policy, signatures are optional and local kits are allowed.

Environment variables for the sandbox proxy and proxy exclusions still work. Model providers can also continue to read API keys through `apiKeyEnv`.

#### Custom secret headers and minimum length

Local custom secrets are substituted only into explicitly bound request headers or the headers in `secret.custom.defaultHeaders`. Existing secrets without header bindings follow that setting, whose default includes common authentication headers such as `Authorization` and `X-Api-Key`.

If a service uses another header, bind the existing secret to it:

```console
$ sbx secret set-custom --placeholder <PLACEHOLDER> --header X-Custom-Key
```

Find the placeholder with `sbx secret ls`. Include `--sandbox <SANDBOX_NAME>` for a sandbox-scoped secret. This command preserves the secret's value, hosts, and source. Alternatively, add the header to `secret.custom.defaultHeaders` for all local secrets that follow the defaults.

Custom secrets must contain at least eight characters, including values from dynamic sources. Existing shorter secrets stop being substituted and must be replaced with longer values. Built-in provider keys are exempt. Restart any daemon older than API 0.53.0 before using secrets without explicit header bindings.

#### HTTPS for host credentials

External endpoints used by local sandboxes must use HTTPS to receive host-managed API keys, OAuth tokens, registry credentials, or custom secrets. Ordinary HTTP requests still follow network policy but receive no host-credential substitution. Managed OAuth token exchanges over HTTP are rejected with HTTP 403. Update affected endpoint URLs to HTTPS. Authentication to daemon-managed internal services and the local model server is preserved.

#### Sensitive host directories

Local sandboxes reject new workspace and host mount paths that overlap Sandboxes configuration, state, kit storage, or filesystem credential directories, including read-only access. Broad workspaces such as your home directory can trigger this restriction.

Choose a narrower project directory. If you intend to grant access to sensitive host data, set `mounts.allowSensitiveState` to `true` before creating or recreating the sandbox. Organization filesystem policy still applies. Turning the setting off doesn't revoke access already admitted.

#### Removing running sandboxes

`sbx rm` and `sbx env rm` refuse to remove a running local sandbox, even when no session is attached. Stop it first with `sbx stop`, or use `--force` to remove it while running. `--force` also skips confirmation.

#### Overlapping published ports

A sandbox rejects port mappings that overlap an existing binding on the same host port, transport, and address family. For example, a wildcard `0.0.0.0:7070` binding conflicts with a default loopback binding on port 7070.

On macOS, previously saved overlapping TCP mappings can prevent the sandbox from starting. Interactive `sbx run` offers another host port; non-interactive starts return an error identifying the conflict.

#### Environment adoption and older sandboxes

`sbx env exec` requires a local sandbox to belong to the environment before it will run commands or forward environment variables. If only the name matches, use interactive `sbx env run` to adopt the existing sandbox.

Sandboxes created before v0.42 again share the host OAuth login for Claude, Codex, Cursor, Droid, and OpenCode. If you signed in inside one of these sandboxes on v0.51 or later, sign in once more to resume using the shared login.

### What's new

#### Local image cleanup

Run `sbx template prune --dry-run` to preview which unused images can be removed. The default selection includes unused untagged and digest-only images. Use an age filter to narrow the selection. Adding `--all` includes unused tagged images and saved templates, so preview that selection before confirming. Images in use remain protected. On standalone Docker Next, pruning stopped sandboxes also removes their unused images. `sbx df` now shows local kit registry cache usage and estimates how much space cleanup can reclaim.

#### Fetch host commits in a clone-mode sandbox

To use the host checkout as the sandbox's Git origin, run `sbx settings set clone.originFromSource true` on the host and start the sandbox. After you commit changes on the host, run `git fetch origin` inside the sandbox, then merge or rebase when you're ready. The host mount is read-only. By default, the sandbox inherits the host repository's origin URL.

#### Quieter scripts

Use `sbx exec --no-progress` for local commands or `sbx run --no-progress` to suppress sandbox startup messages. Command output and errors are still available. Cloud runs also honor `--no-progress` when resuming a named sandbox.

#### Guest memory page sizes

`sbx create` and `sbx run` accept `--page-size 4k`, `16k`, or `64k`, subject to platform support. Linux arm64 hosts with 64 KB pages, including NVIDIA DGX Spark, boot a matching guest by default. Use `--page-size 4k` when a build tool requires 4 KB pages.

The page size persists across restarts. Passing the flag when reconnecting doesn't change an existing sandbox. macOS supports 4 KB and 16 KB guests on arm64; Windows and x86_64 support 4 KB only.

If the host cannot boot the requested guest kernel, `sbx create` now explains why. On supported Linux GPU hosts, the sandbox includes the NVIDIA hook needed by `docker run --gpus all`. GPU startup errors identify problems such as missing VFIO kernel modules or a GPU already in use.

#### Daemon logs

Use `sbx daemon logs` to show the last 100 log lines, `--tail <N>` to change the count, or `--follow` to stream logs while reproducing a problem.

#### Windows workspaces

Additional workspaces support mapped SMB drives while preserving mount targets, read-only access, and filesystem policies. Keep the saved drive mapping available when restarting the sandbox.

#### Cloud network policy in Docker governance

Cloud network policy uses Docker governance. Account-level `sbx --cloud policy` commands edit your Docker governance policy, which also applies to local sandboxes. Set sandbox-specific rules at creation with `--allow-network` and `--deny-network`. The CLI migrates legacy policy automatically and reports conflicts that need resolving.

### Bug fixes and improvements

#### Security and credentials

- Fixed CVE-2026-136998, where a modified third-party kit could reuse a previously approved service binding to send a stored provider credential to an attacker-controlled host. Exploitation required the user to have previously approved the service and subsequently launch the modified kit. Credential injection now enforces the approved destinations for API keys and OAuth tokens. Bindings with no approved destinations are treated as missing.
- The proxy masks custom secrets echoed in response headers and bodies after credential substitution. Filtering is best effort and doesn't cover WebSocket messages or every transformation a service might apply. Masking can change the response format; partial responses and unsupported content encodings return HTTP 502.
- Sandbox networks remain blocked until their egress policy is installed, including after daemon restarts.
- Internal sandbox commands and SSH relay diagnostics have bounded output capture to prevent excessive daemon memory use.
- Repeating `sbx secret set-custom` for the same hosts, environment variable, and scope preserves the placeholder. Bulk secret import and setup preserve existing dynamic secrets by default. On Windows, a conflicting Credential Manager entry produces an error and preserves the existing secret.
- Secret commands reject an explicitly empty sandbox selector before changing global credentials. Failed credential-store writes report an error. MCP header validation errors and cloud recovery commands no longer print credential values.
- OpenAI OAuth sign-in opens the callback listener before launching the browser and reports success after the credentials are saved and synchronized. Canceling after sign-in or switching to an API key no longer skips daemon credential and policy updates. Codex sign-in and refresh work through the credential proxy again.

#### Ports and networking

- `sbx port ls` shows mappings retained by stopped sandboxes as inactive. Republishing a retained mapping succeeds instead of reporting a conflict, and dual-stack bindings appear in a consistent order.
- Publishing a port on a stopped sandbox no longer intermittently fails or leaves an unreachable binding. A non-detached sandbox started by `sbx port publish` stops shortly after the command exits unless another session keeps it running. The saved mapping remains available on subsequent starts.
- TCP forwarding through `sbx ssh proxy` ends when the server inside the sandbox closes the connection.
- Fixed HTTPS certificate verification through the sandbox proxy for images without `/usr/local/share/ca-certificates`.
- Automatically started daemons apply the stored `tls.allowNegativeSerial` and `tls.postQuantumKeyExchange` settings.
- Requests that use injected credentials retain the client's HTTP version. This fixes failures with HTTP/1.1 endpoints and lets gRPC and other HTTP/2-only clients use intercepted hosts.
- `sbx create --deny-network` and `sbx run --deny-network` apply deny rules before startup traffic can reach a blocked host. Governance denials include the server's reason, and policy commands on a fresh installation point you to `sbx policy init`.

#### Cloud sandboxes and kits

- Out-of-range cloud creation errors show the supported TTL range. Structured cloud sandbox listings identify sandboxes whose TTL is paused.
- Cloud launches can use v3 kits directly. A bundled v3 kit bakes a new template on its first cloud launch after upgrading. Kits on uploaded templates skip that step.
- Schedule updates refuse changes that would discard a saved process user. Kits whose capability configuration reads `kit.env` can be launched directly with `sbx --cloud run` but cannot be scheduled.
- Cloud MCP listings distinguish sandboxes with the same unqualified name. Cloud sessions started from a UTF-8 host locale use `C.UTF-8`.
- Kit mixins can use `delivery: inline` on `agent-context@2` to put guidance directly in the local agent profile. Cloud continues to deliver mixin guidance in a per-kit file.
- Source-kit builds and cache reuse use the selected daemon when several apps run on the same host. A failed kit swap preserves unrelated containers. Saving a template with an invalid tag leaves the sandbox running.

#### CLI, authentication, and diagnostics

- When several sandboxes match an agent and working directory, interactive `sbx run` asks which one to use. Use `--name <SANDBOX_NAME>` to select one without prompting.
- An intercepting proxy's response from Docker's sign-in endpoint no longer signs you out. A genuine rejection of your Docker login prompts you to sign in again.
- Policy profile listings and sandbox profile selection exclude Personal Policy profiles and show corporate governance profiles.
- MCP registration checks no longer fail when only a stored OAuth client secret changes.
- CLI errors show the service's explanation without redundant client prefixes or protocol status codes. Connection errors caused by firewalls or TLS-inspecting proxies identify the affected host and suggest diagnostic steps.
- `sbx version` includes the build ID for CI-built binaries. Release clients detect a daemon from a different build even when its version matches and require a restart.
- The daemon exits with an error if its sandbox backend fails to start. `sbx diagnose` reports the active global network policy preset.
- The terminal resizes to match the host after it wakes from sleep. Suggested commands preserve paths containing tabs and PowerShell paths containing apostrophes.
- Startup status distinguishes a daemon still starting its backend from a stopped daemon. On macOS, opening Docker Sandboxes from Finder or Launchpad opens Terminal with CLI help and an interactive shell. The retired `sbx gui` command has been removed.
- Pending policy approvals are available in JSON and YAML. Policy setup messages, kit builder diagnostics, and warnings from daemon restart and secret import no longer mix with command results.
- `sbx skills update --help` warns that updating a skill replaces local edits. Kit startup and install messages identify where to find logs inside the sandbox.

## 0.54.1

{{< release-date date="2026-11-24" >}}

[GitHub release](https://github.com/docker/sbx-releases/releases/tag/v0.54.1)

### What's New

- On macOS, secrets saved before an upgrade can be removed without manually deleting their Keychain entries.

## 0.54.0

{{< release-date date="2026-11-16" >}}

[GitHub release](https://github.com/docker/sbx-releases/releases/tag/v0.54.0)

### 0.54.0

#### Highlights

Docker Sandboxes v0.54.0 adds dedicated port management commands and a TLS compatibility setting for networks that block post-quantum key exchange. It also strengthens generated SSH configuration and clone-mode Git access, improves cloud sandbox creation, and makes CLI errors and output more consistent.

#### Breaking changes and upgrade actions

##### Refresh generated SSH configuration

Generated SSH configuration prevents crafted host or user names from executing shell commands with older OpenSSH clients. After upgrading, rerun `sbx setup ssh` for local connections and `sbx --cloud setup ssh` for cloud connections to update existing configuration.

##### Storage paths when running as root

On Unix, running `sbx` as root uses root's registered home directory and the default storage, credential, and daemon endpoint locations. Inherited overrides, including `HOME`, `XDG_CONFIG_HOME`, `XDG_STATE_HOME`, `XDG_CACHE_HOME`, `SANDBOXES_STORAGE_ROOT`, and `DOCKER_SANDBOXES_API`, are ignored. Ordinary users retain their existing paths and environment overrides.

Before upgrading, stop any older root daemon that uses custom storage. The custom storage data is left untouched.

##### Clone-mode Git remote transport

Fetching from a clone-mode sandbox's `sandbox-<name>` Git remote now uses the daemon socket, restricted to your host user, instead of an unauthenticated localhost TCP port. Starting the sandbox refreshes its remote configuration. Fetching requires the sandbox to be running.

For Git clients that ignore the remote's `uploadpack` setting, enable TCP compatibility with `sbx settings set clone.legacyTcpRemote true`. This takes effect the next time the sandbox starts and exposes the repository and its history to other local accounts on the host. Leave the setting disabled to use the daemon socket. Clone-mode sandboxes using the default transport reject publishing sandbox TCP port 9418.

#### What's new

##### Port management

Use dedicated subcommands to manage ports on local and cloud sandboxes:

- `sbx port ls <SANDBOX>` lists published ports.
- `sbx port publish <SANDBOX> <HOST_PORT>:<SANDBOX_PORT>` publishes a port. Omit the host port to assign one automatically.
- `sbx port unpublish <SANDBOX> <SANDBOX_PORT>` removes all host mappings for that sandbox port. Specify `<HOST_PORT>:<SANDBOX_PORT>` to remove a single mapping.

The legacy `sbx ports` command still works but is deprecated.

##### Networking and policy

- Set `tls.postQuantumKeyExchange` to `false` if a firewall or TLS-inspecting proxy drops or stalls Sandboxes HTTPS connections because it cannot handle post-quantum key exchange. Run `sbx settings set tls.postQuantumKeyExchange false`, then `sbx daemon restart`. The setting defaults to `true`; restore it and restart the daemon to re-enable post-quantum key exchange.
- `sbx policy check network` names the rule that allowed a target. Policy checks explain when further evaluation is needed and how to check a specific HTTP request.
- `sbx policy --help` explains hostname-blocking limitations when an allowed and denied host share an IP address.
- SSH reverse port forwarding no longer consumes a CPU core after its input socket is half-closed.

##### Sandbox lifecycle, kits, and agents

- `sbx run` no longer fails with “network already exists” after an earlier start failed partway.
- When a saved mount's source resolves to a different directory, startup refuses the mount. Remove it with `sbx umount`, then mount the intended directory again.
- Kit installation failures preserve command diagnostics and report network denials observed during installation.
- Image cleanup preserves assembled images referenced by saved kit locks or containers.
- Kit validation checks inherited configuration and reports inherited warnings.
- Existing kit permissions may require confirmation again after upgrading because permission checks use stronger service digests.
- Reattaching to a Kiro or Cursor sandbox relaunches the agent with the command used by its published kit.

##### Authentication and MCP

- `sbx login` reports failure with diagnostic steps when it cannot reach Docker's sign-in service after browser sign-in. Settings errors suggest signing in when administrator settings are unavailable.
- OAuth secret sign-in respects `--no-input` instead of opening browser authorization.
- Declining secret replacement or environment removal cancels the command with a nonzero exit status.
- `sbx inspect` shows a local sandbox's static or dynamic MCP mode and connected servers. These describe the sandbox gateway; use `sbx mcp ls` to list host registrations.
- Loading an MCP server into a cloud sandbox prints a success acknowledgment.

##### Cloud sandboxes

- Creating a sandbox honors the requested architecture when combining published kits with locally built mixins.
- A kit's network allow list no longer replaces the account's network policy when neither `--allow-network` nor `--deny-network` is supplied.
- Cloud creation rejects TTL values outside 15 seconds to 24 hours, explicitly empty timeout actions, and explicitly empty sandbox names before provisioning.
- Declining a sandbox move cancels it with a nonzero exit status. An explicitly empty destination name is rejected before work starts.
- Cloud API connection failures behind HTTP proxies report that the API is unreachable and suggest `sbx --cloud diagnose`, instead of returning a generic 500 error.
- File copies distinguish failed path checks from missing source paths.
- Cloud exec rejects `--detach-keys`, matching local exec. Omit this flag for both `sbx exec` and `sbx env exec`.
- Scheduled runs accept `--workdir` and `-w`. Schedule durations accept case-insensitive units.
- Help clarifies cloud template selection, inherited sizing, incompatible launch options, and the supported cloud SSH setup workflow.

##### CLI and diagnostics

- `sbx diagnose --format json` and `--format yaml` include a stable `id` for each check. Match checks by `id` in scripts; `name` is display text that can change.
- Diagnostic bundles use unique output files so existing workspace links cannot cause other host files to be overwritten.
- MCP progress, warnings, client-secret guidance, and secret-list diagnostics go to stderr, preserving stdout for command results.
- Sandbox and kit inspection report output write failures instead of succeeding silently.
- Cloud-only commands report the required mode without starting a local daemon.
- Installed skills can be removed with the `sbx skills delete` alias.
- Argument validation, shell completion, and secret-removal help more consistently reflect supported options. Kit signing rejects conflicting credential sources, and kit push rejects signing options unless signing is enabled.
- A sandbox with a saved mount no longer restarts when the mount's source path now resolves to a different directory; remove the mount with `sbx umount` and mount the directory again. (CVE-2026-126139)

<!-- END GENERATED RELEASES -->

## Earlier releases

For older versions, see the
[Docker Sandboxes releases on GitHub](https://github.com/docker/sbx-releases/releases).
