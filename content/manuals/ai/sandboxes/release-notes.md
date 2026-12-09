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

## 0.53.0

{{< release-date date="2026-11-11" >}}

[GitHub release](https://github.com/docker/sbx-releases/releases/tag/v0.53.0)

### Highlights

Docker Sandboxes v0.53.0 adds local disk usage reports, Claude in Chrome access, and automatic loopback port publication for kits. It also improves recovery after host network changes, sandbox startup, credential handling, and command output for scripts.

> [!NOTE]
> v0.52.0 was skipped. These release notes cover changes since v0.51.0.

### Breaking changes

#### Gemini agent retirement

The built-in `gemini` agent name is retired. Existing Gemini sandboxes keep running, but cannot be moved with `sbx move`.

#### Agent arguments

`sbx run <agent> -- <args>` preserves the image's entrypoint arguments when you pass a prompt or subcommand, matching cloud behavior. If the entrypoint already includes a subcommand, omit that subcommand from your arguments to avoid running it twice. For example, use `sbx run kiro -- "explain this project"` without repeating `chat`. To run a different subcommand, invoke the agent directly with `sbx exec` in a running sandbox.

#### Credential providers and settings

- Built-in secret reference providers run host tools from a temporary directory and ignore empty or relative `PATH` entries. Put provider tools in absolute `PATH` directories, use absolute configuration paths, and configure asdf or mise versions globally instead of relying on project-only selections.
- `DOCKER_SANDBOXES_USE_DHI` is no longer read. Use `sbx settings set platform.images.useDHI true` to select Docker Hardened Image templates.
- `sbx logout` requires confirmation even without a running daemon. Use `--yes` or `-y` in scripts. `sbx --cloud logout` warns that signing out affects the whole account, then performs the same sign-out.
- Unsupported `--detach` and `--privileged` flags have been removed from `sbx exec` and `sbx env exec`. Local exec commands also reject `--detach-keys` instead of ignoring it.

#### HTTP policy matching

HTTP policy matching treats ASCII letters in URL paths and query parameter names and values case-insensitively. Review rules that rely on case to distinguish allowed and denied requests.

### What's new

#### Security and credentials

- Sandbox restarts check filesystem policy against the original static mount sources and reject inconsistent saved mount metadata. If a mount source resolves elsewhere, restore the original host path or recreate the sandbox. For mismatched saved metadata, recreate the sandbox. Save accessible sandbox files before removing it.
- Kit install hooks expressed as argument lists pass each argument literally, without shell interpretation.
- Claude Code Remote Control keeps environment and session credentials on the host and omits remotely supplied environment variables and MCP configuration. Access requires the `claude.remoteControl` setting.
- Diagnostic bundles redact account names, home-directory installation paths, and usernames in archive filenames. Sanitized errors also redact paths containing spaces or Unicode, and human-readable inspection output removes terminal control characters.
- `sbx rm`, `sbx prune`, and `sbx env rm` avoid deleting a different sandbox that takes over a name after removal is confirmed.

#### Kits, agents, and skills

- Enable `claude.chrome` to let sandboxed Claude Code use Claude in Chrome with your stored Claude subscription OAuth login. Install the host browser extension, sign in with the same account, and start Claude Code with `--chrome`. API-key authentication alone is insufficient. Turning the setting off blocks further connections; end existing browser sessions to revoke active access.
- Kits granted `ports.publish` with `approval: none` can request an automatically assigned loopback host port without prompting. These bindings disappear when the sandbox stops. Fixed host ports still require approval.
- Unused source-kit build images are eligible for cleanup after seven days. Images referenced by existing sandboxes, saved templates, or in-progress operations are retained. Collected builds may need to be restored or rebuilt on later use.
- Kits launched from Docker Console receive configured proxy-managed API-key variables, including the Anthropic and OpenAI variables used by agents such as Hermes.
- Codex uses the local model selected with `--model` instead of falling back to OpenAI. Agent launchers wrapped in `tini` handle positional prompts and subcommands correctly.
- With `--clone`, kit install hooks can access the cloned project in the workspace. V3 kits receive requested privileged container access, so the kit builder can start Docker inside the sandbox.
- Kit inspection and validation warn about unsupported static-file paths. Install progress identifies commands without descriptions, and `sbx kit add` explains when a recorded mount is denied or its host path is missing.
- Skill import previews group skills by source directory, show missing agent directories only with `--verbose`, and avoid incorrect overwrite warnings.

#### Sandbox lifecycle and workspaces

- `sbx run` reattaches to the current directory's sandbox when another directory with the same name has taken the default sandbox name. Creation rejects names that differ from an existing local name only in case.
- Environment files use the last matching port, MCP server name, or additional workspace target, including across merged files. A replacement replaces the whole entry, so repeat every field you want to retain. Invalid host IP bindings are rejected before planning.
- Sandboxes inherit the host's global Git identity when the workspace root isn't a Git repository. SSH sessions use the login shell of the sandbox user.
- `sbx run` preserves agent output when stdin is `/dev/null` or a closed pipe. Image-pull retries continue into the agent session when a cached image is used.
- Sandbox creation and restore retry temporary registry failures while preserving the original mirror and DHI settings. Concurrent commands on macOS are less likely to cause startup failures while reading cache metadata.
- Sandboxes can restart when Docker was manually installed inside them but cannot start, unless their configuration requires Docker inside the sandbox.
- Canceling creation, runs, or kit additions during engine checks stops promptly. Shell environment recovery stops hung subprocesses, and quitting the TUI cancels pending shell startup while preserving terminals already opened.
- `sbx cp` supports copying a directory to a new path ending in `/` and reports a missing destination directory before uploading.
- Clipboard image paste ignores images larger than 64 MiB, returning an empty clipboard to the agent.

#### Networking and policy

- Stalled outbound connections close after about 30 seconds by default, allowing clients to reconnect after host network changes such as connecting a VPN. Tune the timeout with `egress.stalledConnectionTimeoutSeconds`, or set it to `0` to disable it. Restart the daemon to apply a changed value to existing sandboxes.
- Fixed `EOF` errors during sign-in and other requests through TLS-inspecting proxies that reject handshakes offering ML-DSA certificate signatures, including some Zscaler, Palo Alto, and F5 configurations.
- Published loopback ports work with WSL2 mirrored networking, restoring access to the clone-mode Git remote.
- Unpublishing an automatically assigned port keeps it unpublished after a sandbox restart. (CVE-2026-126330)
- Published-port endpoints bracket IPv6 host addresses in list and inspect output, including JSON and YAML.
- Kit pulls work with registries such as Artifactory and self-hosted GitLab whose token service uses a separate host with a private IP address. GitHub release-asset HEAD requests no longer fail with 401 when a GitHub secret is configured.
- DNS answers include CNAME records for aliased hostnames, supporting tools such as Kerberos. HTTPS proxy connections preserve trailing dots in destination names.
- With UDP egress disabled, the first 20 distinct refused external destinations per sandbox network get individual log entries. Further destinations share a `<further blocked attempts>` entry and remain blocked. Denied host UDP traffic is labeled `host.docker.internal`.
- Empty policy rule listings return an empty list in structured output. Declining `sbx policy reset` returns an error, and policy initialization rejects an explicitly empty sandbox scope.

#### Authentication, MCP, and models

- Docker sign-in retries device-code polling after rate-limit access-denied responses. On Linux, a daemon that started before the keychain was available suggests `sbx daemon restart` instead of repeatedly requesting sign-in.
- Unreachable OAuth callbacks time out after 60 seconds. Canceling browser, clipboard, MCP metadata, or image-pull requests also cancels associated helper work and credential reads.
- Environment files can register host MCP commands for multiple sandboxes with independent approval and revocation. Damaged scoped registrations no longer block unrelated MCP gateways.
- Use `--sandbox` with `sbx mcp inspect` or `sbx mcp rm --registration-only` to select a sandbox-owned registration when names are shared. Recovery preserves other sandboxes' registrations and saved credentials.
- MCP, model-provider, and credential errors include corrective commands for unsupported headers, registration conflicts, missing providers, removal failures, and model-server startup timeouts.
- Secret import cancels when confirmation input ends. Conflicting secret-source flags, ambiguous quiet secret listings, and MCP command arguments supplied without `--command` are rejected instead of being silently accepted.

#### Cloud sandboxes

- Create and manage recurring cloud sandbox tasks with `sbx --cloud schedule`. Test tasks with manual runs, inspect run history, and pause or resume recurring runs.
- Sandbox moves reject occupied explicit destination names before capturing or transferring the source. `--name` sets the exact destination name. Cloud-to-local moves derive the default destination name from the source sandbox name even when selected by ID.
- Moving an already-cloud sandbox with `--to cloud` exits cleanly with an explanatory message. Resume recognizes running lifecycle states consistently, and sandboxes whose container creation fails can be deleted instead of remaining stuck.
- Cloud sign-in failures produce warnings and suggest signing in again when appropriate. Invalid SSH certificate lifetimes are rejected even when a cached certificate is available.
- Failed volume and template removals include failure records in JSON and YAML. Port publishing includes the reported protocol in structured output.
- Cloud secret and policy commands reject unsupported local-only flags and filters instead of silently ignoring them. In particular, cloud secret writes reject `--ref` and `--command` instead of storing a literal value.

#### CLI, templates, and diagnostics

- `sbx df` reports local image, container, and managed-volume disk usage and estimated reclaimable space. Use `--verbose` for individual resources. The estimate isn't the amount `sbx prune` alone removes.
- `sbx template ls --all --digests --no-trunc` reveals untagged and digest-only local images. Remove them by repository digest or image ID. JSON and YAML listings preserve full image IDs.
- `sbx inspect` is listed in help and shell completion. Local JSON and YAML inspection includes the sandbox ID and creation time.
- Update notices, confirmation previews, and diagnostic guidance go to stderr to preserve redirected results. Kit pull, sign, and add commands and local template save and load commands write success results to stdout.
- Shell completion covers more supported values, including pull policies, timeout actions, capture modes, shared skills modes, and move destinations. Template save completion suggests source sandboxes, and template flags omit anonymous image IDs.
- Policy checks and MCP authorization accept `-v` for `--verbose`. MCP listings accept `list` as an alias for `ls`, and SSH setup removal accepts `rm` as an alias for `remove`.
- Commands reject more invalid arguments and unsupported options before doing work. Local exec preserves sandbox environment values when a bare host environment variable is unset. Commands requiring confirmation explain how `--no-input` prevents them from proceeding.
- `sbx diagnose --upload` captures daemon goroutine stacks even when the daemon API is unresponsive and retains more crash information and rotated logs. On macOS and Linux, send `SIGUSR1` to `sandboxd` to save goroutine stacks without stopping it.
- Linux packages recommend GNOME Keyring instead of requiring it. Sandbox creation explains missing or inaccessible `/dev/kvm`. Windows handles redirected AppData paths and stops the daemon during per-user MSI upgrades and uninstalls without opening an invisible console.

<!-- END GENERATED RELEASES -->

## Earlier releases

For older versions, see the
[Docker Sandboxes releases on GitHub](https://github.com/docker/sbx-releases/releases).
