---
title: Sandboxes
description: Create and manage cloud sandboxes in the Docker Sandboxes web console.
keywords: docker sandboxes, sandboxes, agents, cloud runtime, terminal, compute
weight: 20
aliases:
  - /agentic-platform/sandboxes/
  - /agentic-platform/guides/manage-sandboxes/
---

Open **Sandboxes** in the web console to find a cloud sandbox and work in
its terminal. Each sandbox has its own filesystem and network settings.
When you create one, the compute size determines the available CPU and
memory. The [kit](kits.md) determines the base image, agent, and tools.
For example, the Hermes kit doesn't include Docker Engine.

To work from Bash or install an agent yourself, choose the Shell kit.
It provides the same environment as [`sbx run shell`](/manuals/sandboxes-cli/agents/shell.md).

## Name a sandbox

When you [launch a sandbox](start.md), you can choose a name or keep the
randomly generated name.

To rename an existing sandbox, open it in the console and edit its name on the
sandbox's detail page.

## Choose a compute size

Select a pay-as-you-go size on either sbx flex or sbx +. To use the one
cloud sandbox included with sbx +, choose the included option in the
compute picker. If the kit needs more resources than the included sandbox
provides, choose a larger pay-as-you-go size. See [Sandbox compute](/manuals/subscription-billing/plans/docker-sandboxes.md#sandbox-compute).

The console sets credentials, tools, policy selections, and compute size at
launch. To use a different selection, create a sandbox.

## Choose a platform

In the compute picker, under **Platform**, choose **auto**, **linux/amd64**
(Intel/AMD), or **linux/arm64** (Arm). The default, **auto**, uses the platform
provided by the kit's image. An explicit platform choice requires the image
to support that platform; otherwise, creation fails.

## Choose a lifetime

On the **New sandbox** page, open the timer and choose a duration under
**Run for**. The console defaults to one hour for all compute sizes.

- For a timed run, choose a duration from 1 to 24 hours. Under **When the
  time is up**, choose **Stop** to pause the sandbox or **Delete** to remove
  it. If **Restart** is available, you can have the sandbox restart when
  the timer expires.
- To keep an agent running without a timer, select **No deadline**, then
  **Run**. The console offers this choice when your account supports it.
  Selecting it hides the timeout actions.

Pay-as-you-go compute charges continue while the sandbox runs, even after
you close the browser. [Scheduled runs](/manuals/sandboxes/lifecycle.md#scheduled-runs)
and [triggered runs](/manuals/sandboxes/lifecycle.md#triggered-runs) require a
time limit.

## Open a sandbox

After you select **Run**, the console shows provisioning progress. When the
sandbox is ready, its detail page opens. Use the terminal to work with your
agent or shell. Reloading the launch page resumes tracking the launch.

Open **Sandboxes** to search by sandbox name or ID, or filter by
**Running**, **Creating**, **Paused**, **Error**, or **Expired** status. Review
its **Kit**, **Cost**, **Time left**, and **On Timeout** action. For a running
sandbox without a timer, the list and detail page show **no deadline**.
Select a sandbox to reopen its detail page and terminal.

The **New** page also lists **Recent sandboxes**. Select a sandbox to reopen it,
or select **See all sandboxes** to open the full list.

In a Claude Code sandbox, paste an image from your clipboard or drag an image
file onto the terminal to attach it to your prompt. Wait for the upload to
finish, type your question, and press Enter to send it.

## Pause, resume, or delete a sandbox {#manage-the-lifecycle}

Closing the tab leaves the sandbox running. To change its state yourself,
open **Sandboxes** and select the sandbox.

- To pause the sandbox, select **Pause** and confirm its status is **Paused**.
  Pay-as-you-go compute charges stop until you resume it.
- To return, select **Restore to connect** in the list or on the detail page.
  If you chose a time limit, the timer starts again when the sandbox resumes.
- To delete the sandbox, first copy out any results or push your commits.
  Then delete it from the console.

See [Sandbox lifecycle](/manuals/sandboxes/lifecycle.md#stop-and-return-later)
for what happens to files and running processes when you pause a sandbox.

## Source code and files

Clone your repository from the sandbox terminal. To bring in files from your
computer or retrieve a result, [copy files with the CLI](/manuals/sandboxes-cli/cloud/usage.md#transfer-files).

To clone a private repository or push changes, use the **GitHub token**
control in the launcher. Copilot uses this token for both the agent and GitHub
repository access. A custom kit must declare a GitHub credential to offer this
option.
Make sure your token has the required repository permissions. You can clone
public repositories without a token, but pushing to them still requires
authentication.

## Open additional shells

Use the **+** button in the terminal tab bar to open another shell in the same
sandbox. Switch tabs to work with multiple shells. The agent remains in its
own tab while you run commands in another.

## Connect from your computer

If the sandbox detail page shows **Connect**, open it to find SSH connection
options. The panel includes a Docker Sandboxes CLI option and a connect script.
For the script, register your public SSH key first. Follow the instructions
in the panel for your chosen connection method.

### Register an SSH key

Register your public SSH key to connect to your sandbox from your computer.

1. Open the user menu and select **Settings**.
2. Under **Sandbox SSH key**, optionally enter a **Name** for the key.
3. Paste your public key into **Public key**, then select **Add key**. Use the
   contents of your public key file, such as `~/.ssh/id_ed25519.pub`. Never
   paste your private key.

Only the public key is stored. It takes effect immediately, without restarting
a sandbox. Check **Registered key** to review it. Adding another key replaces
the registered key. To remove it, select **Delete key** and confirm deletion.

### Access a service by port

To access a web application or development server running in your sandbox:

1. Start the service in the sandbox and note its port.
2. Open **Connect** and find **Connect via a Port**.
3. Enter the port and select **Open Port**.
4. Copy the public URL to access the service.

The sandbox must be running. Port 2222 is reserved for SSH and can't be
published through this control. To stop exposing a service, use the close
action next to its port.

## Sign Git commits

The web console generates a key pair for signing Git commits made by
agents in your cloud sandboxes. Docker keeps the private key outside the
sandbox and displays the public key in **Settings**. This signing key is
separate from the key you register for SSH access to a sandbox.

To have GitHub verify commits signed with this key:

1. Open the console user menu and select **Settings**.
2. Under **Commit signing**, select **Create signing key**.
3. Copy the public signing key displayed in **Signing key**.
4. In your GitHub account settings, open **SSH and GPG keys** and select
   **New SSH key**.
5. Choose **Signing Key** as the key type, paste the public signing key, and
   select **Add SSH key**.

Use an email address verified on your GitHub account for the Git identity
shown under **Git identity** in the console settings.

## Account quotas

The following default quotas apply across your cloud sandbox account, whether
resources are created through the console, CLI, or API:

| Resource | Default limit |
| --- | ---: |
| Concurrent sandboxes | 10 |
| Stored sandboxes | 50 |
| Volumes | 100 |
| Secrets | 100 |
| Images being prepared at the same time | 3 |

Your account can have different quotas. Confirm your account's limits with
Docker before planning a workload that depends on a particular allowance.

Stopping an ordinary sandbox releases its concurrency slot, but the sandbox
still counts toward stored usage. Resuming it needs a concurrency slot. An
always-on sandbox retains its concurrency reservation while stopped. Delete
sandboxes you no longer need to release stored usage.

If the console reports a running sandbox limit, stop or delete a sandbox
before trying again. If it reports a sandbox storage limit, delete a sandbox;
stopping it doesn't free a stored-sandbox slot.

## Check sandbox configuration

If your agent cannot reach a service or use a tool:

- Check that the network policies allow access to the service.
- For an MCP tool, check that you [selected its server for this sandbox](mcp.md#select-tools-for-a-sandbox)
  and completed any authorization the service requires.
- If the service requires authentication, check that its credential was
  included when you created the sandbox.
