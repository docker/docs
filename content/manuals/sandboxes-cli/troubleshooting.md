---
title: Troubleshoot the Docker Sandboxes CLI
linkTitle: Troubleshooting
weight: 130
description: Diagnose CLI problems with sandbox startup, workspaces, model access, networking, and the local daemon.
keywords: docker sandboxes, sbx, troubleshooting, diagnostics, reset, network policy, dns, git, ssh
aliases:
  - /ai/sandboxes/troubleshooting/
---

Run `sbx diagnose` to check your local installation. For a cloud sandbox,
use [`sbx --cloud diagnose`](cloud/usage.md#diagnose-cloud-access) to check
connectivity and account access. The daemon restart and reset procedures
below apply only to your local installation.

## Diagnose a CLI problem

### Run diagnostics

Before digging into a specific issue, run
[`sbx diagnose`](/reference/cli/sbx/diagnose/) to check for common problems
with your installation, such as a missing CLI binary, daemon reachability
problems, a CLI/daemon version mismatch, missing storage directories, or
broken authentication.

```console
$ sbx diagnose
```

The command prints a summary of checks that passed, warned, or failed, along
with suggested fixes. Use `--json` or `--format yaml` for machine-readable
output, or `--format github-issue` to generate a Markdown snippet suitable for pasting
into a GitHub issue.

### View daemon logs

To investigate local daemon errors, show the last 100 lines of the daemon log:

```console
$ sbx daemon logs
```

Use `--tail` to change the number of recent lines shown:

```console
$ sbx daemon logs --tail 200
```

To keep printing log lines while you reproduce an issue, use `--follow`:

```console
$ sbx daemon logs --follow
```

Press Ctrl+C to stop following.

## Sandbox startup and recovery

### Sandbox is not responding

If `sbx ls` shows `running (not responding)`, Docker Sandboxes has detected
that the sandbox isn't responding to commands. Stop and start that sandbox,
then retry your command:

```console
$ sbx stop <SANDBOX_NAME>
$ sbx run --name <SANDBOX_NAME>
```

Files saved in the sandbox are kept when you stop and start it.

### Local sandbox could not be loaded

`sbx ls` may report that a local sandbox `could not be loaded` if the
sandbox's network is missing when the daemon starts.

If you can't start the sandbox or run commands in it, try recovering your
files by saving the container filesystem as a template:

```console
$ sbx template save my-sandbox recovered:v1
```

The template excludes mounted workspaces and volumes. Back up any files
you need from those mounts separately, including Docker data in
`/var/lib/docker`.

[Start a sandbox from the template](usage.md#save-and-reuse) and check
your files. Remove the original sandbox only after you've recovered
everything you need:

```console
$ sbx rm my-sandbox
```

### Restart the sandbox daemon

If sandbox commands hang, fail to connect to the daemon, or keep returning
daemon errors, restart the sandbox daemon before resetting sandbox state:

```console
$ sbx daemon restart
```

Then retry the command that failed. Restarting the daemon doesn't delete
sandbox data. If the issue persists or state is corrupted, use
[`sbx reset`](/reference/cli/sbx/reset/).

### Daemon fails to start after downgrading

If you downgrade `sbx` to a version older than the one that last managed your
local state, the daemon may fail to start with a database version mismatch:

```text
error: failed to start backend in-process: start backend: creating containerd
server: ... database is at major version 6, but this binary only supports up
to major version 1
```

A newer version of `sbx` upgraded the local database to a schema that older
binaries don't understand. To recover, reset all sandbox state:

```console
$ sbx reset --preserve-secrets
```

This stops all VMs and deletes all sandbox data. You'll need to create new
sandboxes afterwards. The `--preserve-secrets` flag keeps any secrets you've
set so you don't have to reconfigure them.

### Resetting sandboxes

If you hit persistent issues or corrupted state, run
[`sbx reset`](/reference/cli/sbx/reset/) to stop all VMs and delete all sandbox
data. Create fresh sandboxes afterwards.

### Removing all state

As a last resort, if `sbx reset` doesn't resolve your issue, you can remove the
`sbx` state directory entirely. This deletes all sandbox data, configuration, and
cached images. Stop all running sandboxes first with `sbx reset`.

For root cleanup on macOS or Linux, replace `~` in these commands with root's
registered home directory. Using `sudo` does not change how your shell expands
`~`. See [Storage paths when running as root](faq.md#which-storage-paths-are-used-when-running-as-root)
for the environment overrides that `sbx` ignores.

{{< tabs >}}
{{< tab name="macOS" >}}

```console
$ rm -rf ~/Library/Application\ Support/com.docker.sandboxes/
```

{{< /tab >}}
{{< tab name="Windows" >}}

```powershell
> Remove-Item -Recurse -Force "$env:LOCALAPPDATA\DockerSandboxes"
```

{{< /tab >}}
{{< tab name="Linux" >}}

Sandbox state on Linux follows the XDG Base Directory specification and is
spread across three directories:

```console
$ rm -rf ~/.local/state/sandboxes/
$ rm -rf ~/.cache/sandboxes/
$ rm -rf ~/.config/sandboxes/
```

If you run `sbx` as an ordinary user and have set custom `XDG_STATE_HOME`,
`XDG_CACHE_HOME`, or `XDG_CONFIG_HOME` environment variables, replace
`~/.local/state`, `~/.cache`, and `~/.config` with the corresponding values.

{{< /tab >}}
{{< /tabs >}}

## Storage and build resources

### Check sandbox disk usage

If you're running low on disk space, check how much storage your local
sandbox images, containers, and managed volumes use:

```console
$ sbx df
```

The summary shows the size and estimated reclaimable space for each resource
type. To identify individual images, containers, or volumes taking up space,
run:

```console
$ sbx df --verbose
```

Image totals count shared layers once and include image data retained by
containers after you remove the image's tags. Host bind mounts, logs, and caches
are excluded, so the report doesn't account for all disk space used on your host.
A measurement shown as `unknown` couldn't be determined.

To reclaim space, choose which unused resources to remove:

- For stopped sandboxes, [preview the cleanup](usage.md#start-stop-and-remove)
  with `sbx prune --dry-run`.
- For unused local images, preview with `sbx template prune --dry-run`, then
  run `sbx template prune` to remove them. Images used by running or stopped
  sandboxes are protected.

Image pruning selects digest-only and untagged images by default. Add `--all`
to include unused tagged images, including saved templates. For age filters
and other options, see the
[`sbx template prune` reference](/reference/cli/sbx/template/prune/).

The reclaimable estimate covers unused resources of each type. Shared storage
and resources still in use can reduce or delay the space recovered.

### Sandbox runs out of disk space

The sandbox root (`/`) filesystem defaults to 20 GB. To increase it, set
`DOCKER_SANDBOXES_ROOT_SIZE` before creating the sandbox:

```console
$ DOCKER_SANDBOXES_ROOT_SIZE=40g sbx run claude
```

`DOCKER_SANDBOXES_ROOT_SIZE` controls the root filesystem size. The Docker data
disk at `/var/lib/docker` is independent and defaults to 10 GB. To change the
Docker data disk size for a sandbox, set `DOCKER_SANDBOXES_DOCKER_SIZE` when you
create it:

```console
$ DOCKER_SANDBOXES_DOCKER_SIZE=20g sbx run claude
```

The Docker data disk must be at least 512 MiB. The environment variable doesn't
resize existing volumes.

For a [clone-mode sandbox](usage.md#clone-mode), set
`DOCKER_SANDBOXES_CLONED_WORKSPACE_SIZE` before creating the sandbox to
configure the cloned workspace volume capacity. The variable accepts
human-readable size strings such as `100g`:

```console
$ DOCKER_SANDBOXES_CLONED_WORKSPACE_SIZE=100g sbx run --clone claude .
```

### Image pulls fail on eCryptfs

On Linux, image pulls can fail with an I/O error when the sandbox state
directory is on eCryptfs.

If [`sbx diagnose`](#run-diagnostics) reports `state directory is on eCryptfs`,
use a filesystem other than eCryptfs for sandbox state.

### Builds fail because of unsupported memory page sizes

If a build tool fails because it requires 4 KB memory pages, create a local
sandbox with `--page-size 4k`. Some tools are incompatible with the larger
pages used by default on arm64 hosts. Without an explicit page size, the guest
matches the host's page size when the corresponding kernel is installed,
and falls back to `4k` otherwise.

Check the page size in bytes inside the affected sandbox:

```console
$ sbx exec <SANDBOX_NAME> getconf PAGESIZE
```

If the tool requires 4 KB pages and the sandbox reports a larger value,
create another sandbox with 4 KB pages and retry the build there:

```console
$ sbx create --name <NEW_SANDBOX_NAME> --page-size 4k claude .
```

You can also pass `--page-size 4k` to `sbx run` when creating a sandbox.
The page size persists across restarts. Passing the flag when reconnecting to
an existing sandbox doesn't change its page size.

## Workspaces and files

### Sandbox doesn't contain my project files

A cloud sandbox has its [own filesystem](/manuals/sandboxes/local-and-cloud.md).
For a local sandbox, check how you started it.

The workspace path is optional for `sbx create`. When you omit it, the
command creates a mountless sandbox. For
example, these commands create and attach to a sandbox without mounting your
host project files:

```console
$ sbx create --name <sandbox-name> <agent>
$ sbx run --name <sandbox-name>
```

By contrast, `sbx run` mounts the current directory when you don't pass a
workspace path:

```console
$ sbx run <agent>
```

A sandbox's workspace configuration is fixed when the sandbox is created. To
reuse the name of an existing mountless sandbox, first
[copy out any files you want to keep](usage.md#copy-files-between-host-and-sandbox),
then remove and recreate it with a workspace path:

```console
$ sbx stop <sandbox-name>
$ sbx rm <sandbox-name>
$ sbx run --name <sandbox-name> <agent>
```

See [Choose a workspace](usage.md#choose-a-workspace) for mountless, direct,
and clone-mode behavior.

### Sandbox reports a mount state error

If a sandbox reports `saved mount metadata does not match the container`,
remove and recreate the affected sandbox. Before removing it,
[copy out any files you want to keep](usage.md#copy-files-between-host-and-sandbox)
if the sandbox is still accessible. Removing a sandbox deletes its sandbox data.

If the error says `a recorded mount source now resolves to a different path`,
restore the original host source path, or remove and recreate the sandbox.
This can happen if you replace the source directory or one of its parent
directories with a symlink to a different location.

Changing a host symlink to point elsewhere doesn't move an existing static
mount. The sandbox retains the original source, and filesystem policy checks
when you reuse the sandbox include that source.

### Sandbox won't restart after a drive disconnects

If an additional workspace uses a mapped SMB drive on Windows, restore the
original drive mapping before restarting the sandbox. The saved mapped path
must remain available for filesystem policy checks, even if the network share
is still reachable. Remapping the drive doesn't change the saved workspace
source.

To use a different mapped path, remove and recreate the sandbox with the
updated workspace path. Before removing the sandbox,
[copy out any files you want to keep](usage.md#copy-files-between-host-and-sandbox)
if it's still accessible. Removing a sandbox deletes its sandbox data.

### Filesystem operations are slow in large repositories

Filesystem operations such as `git status`, `git log`, or directory scans can
be noticeably slow when you pass a workspace path and use direct mode.
Virtiofs caching speeds up these workloads. Clone-mode sandboxes always enable
it, so this tuning applies only to direct mode.

Virtiofs caching is enabled by default on all operating systems. If you
experience Git index corruption or unexpected file content, disable caching
with the kill switch and recreate the sandbox:

```console
$ DOCKER_SANDBOXES_ENABLE_VIRTIOFS_CACHE=0 sbx run <agent>
```

### Workspace crosses the Windows/WSL filesystem boundary

When a workspace crosses the boundary between Windows and Windows Subsystem for
Linux (WSL), file access can slow down and Linux file operations such as creating
symlinks or changing permissions can fail. Use the `sbx` build that matches the
filesystem where your project is stored.

{{< tabs >}}
{{< tab name="Windows" >}}

For a project on a Windows drive, use `sbx.exe` with a Windows path in PowerShell.

```powershell
sbx.exe create claude 'C:\projects\my-app'
```

Linux `sbx` in WSL reaches Windows drives through mounts such as `/mnt/c`.

{{< /tab >}}
{{< tab name="WSL" >}}

For a project in the WSL filesystem, use the Linux build of `sbx` inside WSL.

```console
$ sbx create claude ~/projects/my-app
```

Windows `sbx.exe` reaches the WSL filesystem through shares such as
`\\wsl.localhost\` or `\\wsl$\`.

{{< /tab >}}
{{< /tabs >}}

When `sbx create` or `sbx run` creates a sandbox, it checks the workspace,
additional workspaces, and host paths passed with `--mount`. The same check
applies when you provision a sandbox from an [environment file](configuration/environment-files.md),
such as with `sbx env create` or `sbx env run`. If a path crosses the boundary,
`sbx` names the path in a warning and asks you to confirm. Without an
interactive terminal, or with `--no-input`, `sbx` refuses to create the sandbox.

Reattaching with `sbx run --name <SANDBOX_NAME>` reuses the existing sandbox's
workspace, so it skips this confirmation.

### Clone mode reports "not in a Git repository" on WSL

After you confirm the cross-filesystem path,
[`sbx.exe run --clone`](usage.md#clone-mode) can still report this error for
a valid Git repository on the WSL filesystem:

```console
> sbx.exe run --clone claude \\wsl.localhost\Ubuntu\home\you\repo
error: --clone requires a Git repository, but \\wsl.localhost\Ubuntu\home\you\repo is not in a Git repository
```

The cause is Git's dubious ownership check. When Git on Windows accesses a
repository owned by a different user across the WSL boundary, it refuses to
operate on it, so the underlying repository detection fails:

```console
> git -C \\wsl.localhost\Ubuntu\home\you\repo rev-parse --show-toplevel
fatal: detected dubious ownership in repository at '//wsl.localhost/Ubuntu/home/you/repo'
```

If you trust the repository and want to keep using it from Windows, add it to
Git's `safe.directory` list, then run the command again.

```console
> git config --global --add safe.directory '%(prefix)///wsl.localhost/Ubuntu/home/you/repo'
> sbx.exe run --clone claude \\wsl.localhost\Ubuntu\home\you\repo
```

This setting only resolves Git's ownership check. Creating a sandbox with this
share still requires [filesystem confirmation](#workspace-crosses-the-windowswsl-filesystem-boundary).

## Kits and agent setup

### Kit fails to install: source not in allowlist

If loading a kit fails with a message like its source is not in your
allowlist:

```console
$ sbx run claude --kit "git+https://github.com/docker/sbx-kits-contrib.git#dir=vale"
```

`sbx` restricts kit installs to an allowlist of sources, which defaults to
Docker Hub (`docker.io/`) only. Add the kit's publisher to the
[`kit.allowedSources`](configuration/settings.md#kitallowedsources) setting,
keeping the entries you want to retain:

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/docker/"]'
```

Then run the command again. For details, including how to allow local kits or
any remote source, see [Restrict kit sources](/manuals/sandboxes-cli/use-kits.md#restrict-kit-sources).

### Kit install or startup command fails

If `sbx create` or `sbx run` shows ✗ on a kit's install command, or warns that a
startup command failed, the full output is inside the sandbox. Read it with
`sbx exec`:

```console
$ sbx exec <sandbox-name> cat /var/log/sbx-kits/<kit>/install-<n>.log
$ sbx exec <sandbox-name> cat /var/log/sbx-kit-startup.log
```

`<n>` is the install command's position in the kit's `install` list, starting
at 0. To stream every install command's output and the startup log while the
sandbox is created, run `sbx -D create` or `sbx -D run`. See
[Debug a kit](/manuals/sandboxes/kits/author/debug.md) for how to read
the output and fix the common causes.

## Sign-in and model access

### Docker authentication failure

If you see a message like `You are not authenticated to Docker`, your login
session has expired. In an interactive terminal, the CLI prompts you to sign in
again. In non-interactive environments such as scripts or CI, run `sbx login`
to re-authenticate.

### Agent authentication failure

First [check access to your model provider](/manuals/sandboxes/models.md#if-model-requests-fail),
then check how you launched the agent.

#### Docker inference

If the agent asks for another provider's credentials, check whether you
created the sandbox with `--kit docker/inference`. The kit configures the
`docker-managed` provider. Returning to an existing sandbox keeps its
original configuration. To test with a fresh sandbox, use an unused name:

```console
$ sbx run --name inference-check --kit docker/inference claude
```

For cloud sandboxes, you can check cloud access with
`sbx --cloud diagnose`. This checks the cloud connection, not model requests.

If model requests fail, inspect network decisions with `sbx policy log`
for a local sandbox or `sbx --cloud policy log <SANDBOX_NAME>` for a cloud
sandbox.

#### Your provider account

For API key errors, check the key in the [secret store](configuration/credentials/_index.md)
for the sandbox you're running. If you signed in with a subscription, check
the [agent's sign-in instructions](agents/_index.md).

If credentials are configured correctly but API calls still fail, check
`sbx policy log` and look at the **PROXY** column. Requests routed through
the `transparent` proxy don't get credential injection. This can happen when a
client inside the sandbox (such as a process in a Docker container) isn't
configured to use the forward proxy. See
[View network activity](../ai-governance/local/test-monitor.md#view-network-activity)
for details.

## Network connections and certificates

### Network access and policy

For problems caused by network rules, approvals, or organization governance,
such as blocked requests, inactive allow rules, or missing audit records, see
[Troubleshoot governance](../ai-governance/troubleshooting.md).

### SSH and other non-HTTP connections fail

Non-HTTP TCP connections such as SSH can be allowed by adding a policy rule for
the destination. Hostname rules work for these connections because the sandbox
recovers the hostname from its DNS resolver when the protocol doesn't include
one:

```console
$ sbx policy allow network "myhost:22"
```

If the destination is reached by IP address without a DNS lookup, the hostname
can't be recovered. Use an address-based rule in that case:

```console
$ sbx policy allow network "10.1.2.3:22"
```

UDP requires [experimental UDP egress](../ai-governance/local/network-rules.md#allow-outbound-udp)
and UDP allow rules. ICMP is blocked and can't be unblocked with policy rules.

For Git operations over SSH, you can either add an allow rule for the Git
server's hostname or IP address, or use HTTPS URLs instead:

```console
$ git clone https://github.com/owner/repo.git
```

### Short hostnames don't resolve

If a short hostname such as `myhost` resolves on your host but not inside a
sandbox, the sandbox isn't using your host's DNS search domains. License
managers such as FlexLM can hit this when a license server returns an
unqualified hostname.

The sandbox's `/etc/resolv.conf` is read-only and lists only the sandbox's own
search domain. For a short name, the resolver tries that domain first, then the
name on its own. The sandbox checks every DNS lookup against your network
policy, so unless the policy allows the bare name, the lookup is blocked.
`sbx policy log` lists the short name as a blocked host.

To add your organization's domain to the search list:

1. Allow the full hostname. A rule without a port allows every port on that
   host:

   ```console
   $ sbx policy allow network myhost.example.com
   ```

2. Open a shell in the sandbox:

   ```console
   $ sbx exec -it <sandbox-name> bash
   ```

3. Add a `LOCALDOMAIN` export to `/etc/sandbox-persistent.sh`, replacing
   `example.com` with your domain:

   ```bash
   cat >> /etc/sandbox-persistent.sh <<'EOF'
   export LOCALDOMAIN="$(awk '$1 == "search" { $1 = ""; print }' /etc/resolv.conf) example.com"
   EOF
   ```

   Bash reads this file at startup, so the agent and the programs it starts
   see the variable. The line keeps the sandbox's own domain first, which the
   sandbox needs to resolve its own hostname, and rebuilds the value each time
   instead of appending to it.

4. Restart a running agent, or stop and start the sandbox, to pick up the
   variable.

This workaround has limits:

- Only programs that use glibc's resolver read `LOCALDOMAIN`. Programs in
  Alpine-based images and statically linked Go binaries ignore it.
- Only processes started from Bash inherit the variable. A program run
  directly with `sbx exec`, without a shell, doesn't.
- The file belongs to the sandbox, so add the line again in each new sandbox.

If you can, configure the license server to return fully qualified
hostnames instead.

### Can't reach a service running on the host

If a request to `127.0.0.1` or a local network IP returns "connection refused"
from inside a sandbox, the address is not reachable from within the sandbox VM.
See [Accessing host services from a sandbox](workflows/development.md#accessing-host-services-from-a-sandbox).

### Model service problems

For problems with `sbx run --model`, see
[Troubleshoot the model service](configuration/models.md#troubleshoot-the-model-service).

### MCP server streams stall

If a remote MCP server's HTTP/2 handling stalls long-lived streams, register
it with `--disable-http2` to use HTTP/1.1:

```console
$ sbx mcp add acme --url https://mcp.acme.com/mcp --disable-http2
```

Replace the example URL with your MCP endpoint. The setting applies to later
connections to this server. The flag requires `--url` and can't be used with
`--command` or `--local`. For registration options, see
[Register an MCP server](mcp-gateway.md#register-an-mcp-server).

### API calls fail with a certificate error

If your organization uses a proxy that inspects HTTPS traffic, agent requests
can fail with a certificate error such as
`SSL certificate problem: self-signed certificate in certificate chain`. Install
your organization's internal root CA inside the sandbox so the agent and its
SDKs trust certificates signed by the proxy. Certificate errors can stop a
request before the credential proxy can inject credentials.

For repeatable setup with a built-in agent, create a
[mixin kit](/manuals/sandboxes/kits/author/patterns.md#run-setup-after-combining-kits)
that installs the CA when the sandbox is created. Save the example descriptor
as `internal-ca/internal-ca.yaml` and place your certificate beside it.

Use a PEM-encoded certificate with a `.crt` extension. If traffic can be signed
by more than one internal proxy, install each proxy's root CA before running
`update-ca-certificates`.

Create a sandbox with the kit:

```console
$ sbx run claude --kit ./internal-ca/
```

To update an existing sandbox, copy the certificate into the sandbox and update
the trust store:

```console
$ sbx cp ./internal-ca.crt <sandbox-name>:/tmp/internal-ca.crt
$ sbx exec <sandbox-name> -- sudo install -m 0644 /tmp/internal-ca.crt /usr/local/share/ca-certificates/internal-ca.crt
$ sbx exec <sandbox-name> -- sudo update-ca-certificates
```

> [!IMPORTANT]
> Install the CA into the system trust store with `update-ca-certificates`, as
> shown above. Don't override the sandbox's TLS trust variables (such as
> `SSL_CERT_FILE`) to point at only your internal CA. Doing so replaces the
> system bundle
> and breaks the trust the credential proxy depends on, so requests on the
> `forward` egress path fail.

If API calls still fail after installing the CA, run `sbx policy log` and check
the egress path in the **PROXY** column:

- `forward`: the credential proxy terminates TLS and presents its own
  certificate, which the sandbox already trusts. Requests on this path don't
  need the internal CA, and overriding the sandbox's trust variables breaks
  them, as described above.
- `forward-bypass` and `transparent`: the proxy forwards packets to the
  upstream proxy without terminating TLS, so the sandbox sees your
  organization's certificate directly. These paths are where installing the
  internal CA applies. The only difference between them is whether the client
  knows it's talking to a proxy.

#### Certificate errors during Docker builds

Containers started by the sandbox's Docker Engine have their own trust stores.
They don't inherit the sandbox's installed certificates. If an HTTPS download
in a Dockerfile fails with `self signed certificate in certificate chain`,
install the proxy CA in the build image before the download.

From a shell inside the sandbox, write its proxy CA into your build context:

```console
$ printf '%s' "$PROXY_CA_CERT_B64" | base64 -d > sbx-proxy-ca.crt
```

For a Debian-based image with `ca-certificates` installed, copy the certificate
and update the trust store before commands that make HTTPS requests:

```dockerfile
FROM python:3.13-slim
COPY sbx-proxy-ca.crt /usr/local/share/ca-certificates/sbx-proxy-ca.crt
RUN update-ca-certificates
```

Build inside the sandbox, passing its proxy settings to the build:

```console
$ docker build --build-arg HTTP_PROXY --build-arg HTTPS_PROXY --build-arg NO_PROXY -t my-app .
```

If your organization also inspects TLS, install its root CA in the build image
as a separate `.crt` file before `update-ca-certificates`. Keep the system CA
bundle intact so the image trusts both proxies and public certificate
authorities. The earlier [certificate troubleshooting](#api-calls-fail-with-a-certificate-error)
explains which proxy paths need each CA.

Keep the generated proxy certificate out of version control. Regenerate it and
rebuild the image if the sandbox proxy CA changes.

## Git and SSH signing

### SSH agent socket is missing

If `SSH_AUTH_SOCK` is set inside a sandbox but `ssh-add -L` reports
`No such file or directory`, check whether your custom template includes
`socat`. Docker Sandboxes uses it to create the socket that forwards requests
to your host SSH agent. Installing OpenSSH client tools alone isn't enough.

For an Ubuntu-based custom template, add `socat` to the packages installed as
root in your Dockerfile, then rebuild the template and create a sandbox from
it. Docker-provided sandbox templates already include `socat`.

If the socket exists but forwarding still fails, check the
[SSH agent settings](/manuals/sandboxes-cli/workflows/git.md#configure-ssh-agent-forwarding).

### Sandbox commits aren't signed

Docker Sandboxes can sign Git commits with SSH keys from your host agent.
For setup steps, see [Commit signing](workflows/git.md#commit-signing).

Forwarding is enabled by default. Check
[`ssh.agentForwardingEnabled`](configuration/settings.md#sshagentforwardingenabled)
and [`ssh.agentSocketPath`](configuration/settings.md#sshagentsocketpath) to
confirm that forwarding is enabled and inspect the socket selection:

```console
$ sbx settings get ssh.agentForwardingEnabled
$ sbx settings get ssh.agentSocketPath
```

If you use each client's current `SSH_AUTH_SOCK`, reconnect from a shell where
it points to the intended agent. If `ssh.agentSocketPath` returns a path,
confirm that it points to an active host agent. After changing forwarding or
the socket selection, run `sbx daemon restart`.

If `ssh-add -L` prints `The agent has no identities.`, the sandbox can reach
the forwarded agent, but the host agent doesn't have a loaded key. Load the
signing key into your host SSH agent:

```console
$ ssh-add ~/.ssh/id_ed25519
```

If commit signing works on the host but fails in a sandbox, check whether Git
is configured to sign with a host file path such as
`/Users/me/.ssh/id_ed25519.pub`. The sandbox uses the forwarded SSH agent, not
the host key file path. Use the inline public key form instead:

```console
$ git config --global gpg.format ssh
$ git config --global user.signingkey "key::$(ssh-add -L | head -n 1)"
```

If Git reports that `ssh-keygen` is missing, use a sandbox template that
includes OpenSSH client tools.

If `git log --show-signature` reports that `gpg.ssh.allowedSignersFile` needs
to be configured, Git can't verify the SSH signature locally. This verification
config isn't required to create signed commits. GitHub uses the SSH signing
keys configured in your GitHub account to verify commits.

GPG and S/MIME signing keys aren't available inside the sandbox. If your
repository or organization requires GPG or S/MIME signatures, or if SSH signing
isn't configured, use one of these workarounds:

- Commit outside the sandbox. Let the agent make changes without committing,
  then commit and sign from your host terminal.

- Sign after the fact. Let the agent commit inside the sandbox, then re-sign
  the commits on your host:

  ```console
  $ git rebase --exec 'git commit --amend --no-edit -S' origin/main
  ```

  This replays each commit on the branch and re-signs it with your local
  signing key.

## Collect and share diagnostics

### Enable automatic diagnostics uploads

To opt in to automatic diagnostics uploads after certain daemon errors, set
[`diagnostics.autoUpload`](configuration/settings.md#diagnosticsautoupload) to
`yes`:

```console
$ sbx settings set diagnostics.autoUpload yes
```

Automatic bundles include basic system information and client, daemon, crash,
and MCP logs. Docker Sandboxes redacts recognized identity values and
credential patterns, but collected logs can still contain user content. Failed
uploads remain in a local queue for a later retry.

### Report an issue

If you've exhausted the steps above and the problem persists, file a GitHub
issue at [github.com/docker/sbx-releases/issues](https://github.com/docker/sbx-releases/issues).

To help Docker investigate, generate a diagnostics bundle and share it when
reporting the issue:

```console
$ sbx diagnose --upload
```

The bundle contains daemon logs, diagnostic check results, and basic system
information. When `--upload` is confirmed, the bundle is uploaded to Docker
support and the command prints a diagnostics ID. Include this ID in your
issue so the team can correlate it with the uploaded bundle.

Without terminal input, `sbx diagnose --upload` saves the bundle locally and
skips the upload. Check for a diagnostics ID to confirm that the upload
succeeded.
