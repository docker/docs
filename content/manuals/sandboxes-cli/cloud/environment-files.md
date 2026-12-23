---
title: Work on a project in a cloud sandbox with an environment file
linkTitle: Run a project from a file
description: Create a repeatable cloud sandbox with sbx env, copy in your project, work with an agent, and retrieve your changes.
keywords: docker sandboxes, cloud sandbox, sbx env, sbxenv, environment file
weight: 25
aliases:
  - /ai/sandboxes/cloud/environment-files/
---

You can use a project's environment file to run the same agent in a cloud
sandbox. The sandbox has its own filesystem, so you can work on a copy of
your project and bring the agent's changes back for review.

## Prepare your environment

Sign in to the CLI with the Docker account that has your
[cloud sandbox subscription](_index.md#prerequisites). Cloud compute charges apply. Use the [environment file example](../configuration/environment-files.md#start-an-environment)
or adapt your own project file. The commands below run from the directory
containing `sbxenv.yaml` and the project directory `web-app/`. The example uses `name: web-app`
and `agent: claude`. Leave local workspace and port
settings in `local.yaml` and omit that file from the cloud commands.

Configure [model access for the agent](../start.md#choose-a-model-source).
For example, to use your own Anthropic API key, save it in the cloud secret
store before creation:

```console
$ sbx --cloud secret set anthropic
```

If you plan to push commits to GitHub from the sandbox, also set a token with
write access to the repository. Scope the token to the name in your file:

```console
$ sbx --cloud secret set github --sandbox web-app
```

The environment selects its cloud credentials at creation. If you decide to
push later, you can still copy the work back and push from your local checkout.

## Create the sandbox and add your project

Review the plan, including any inherited credentials, then create the sandbox
without attaching. This example sets a two-hour lifetime ending in deletion.
[Choose a different timeout](lifetimes.md#set-a-deadline) if you need longer.

```console
$ sbx --cloud env plan sbxenv.yaml
$ sbx --cloud env create --ttl 2h --on-timeout delete sbxenv.yaml
```

Review the contents of `web-app/` before copying. The upload includes
uncommitted changes and ignored files such as `.env`. If the directory
contains secrets, dependencies, or build output you want to exclude, copy
only the files you need into a staging directory and upload that directory.

```console
$ sbx --cloud cp ./web-app web-app:/home/agent/workspace/web-app
```

Use a destination that doesn't already exist so the project lands at the
path shown. The copy is a one-time transfer. Directory uploads skip symbolic
links by default and omit empty directories. See [Transfer files](usage.md#transfer-files)
for copy options.

For a Git workflow, you can also clone a repository inside the sandbox.
Cloning a specific commit gives contributors the same starting point. Check
the [network policy](network-policy.md) for hosts the agent needs to reach.

## Work with the agent

Attach to the environment:

```console
$ sbx --cloud env run sbxenv.yaml
```

For example, ask the agent to work in `/home/agent/workspace/web-app`,
install the project's dependencies, and run its tests. Press `Ctrl+\` to
detach and run the same command to reconnect. Omit the timeout flags when
reconnecting. If you [override the launch command](../configuration/environment-files.md#set-the-launch-command),
`run` starts a fresh session.

You can also inspect a copied Git working tree from your terminal:

```console
$ sbx --cloud env exec sbxenv.yaml -- \
    git -C /home/agent/workspace/web-app diff --stat
```

## Retrieve your work and clean up

Copy the project back before the sandbox expires. Choose a fresh local
directory so you can review the result alongside your original checkout:

```console
$ sbx --cloud cp web-app:/home/agent/workspace/web-app ./web-app-result
```

### Push changes to GitHub instead

If you configured a GitHub token, the agent can push from a cloned repository
or a copied working tree that includes its `.git` history. Use an HTTPS
remote the token can write to. For example, ask the agent to commit its
changes on a branch named `cloud-fixes` and push the branch to `origin`.
In your local checkout, retrieve the branch for review:

```console
$ git -C web-app fetch origin
$ git -C web-app switch --track origin/cloud-fixes
```

### Remove the environment

Once you've retrieved the files or commits, run the removal command and
review the destroy plan before approving it:

```console
$ sbx --cloud env rm sbxenv.yaml
```

## Automate the initial upload

For repeated cloud runs, put the copy command in a second file named
`upload.yaml`, alongside `sbxenv.yaml`. The `postCreate` command runs on
your machine after creation and before the agent attaches:

```yaml
lifecycle:
  postCreate:
    - name: Upload project
      command: sbx --cloud cp ./web-app "$SBX_SANDBOX_NAME:/home/agent/workspace/web-app"
```

For a fresh environment, pass both files from the start:

```console
$ sbx --cloud env run --ttl 2h --on-timeout delete sbxenv.yaml upload.yaml
```

The upload reads `web-app/` relative to the first file's directory. The same
file selection rules apply as for the manual copy. Reconnecting skips the
upload, so it leaves the agent's work in place:

```console
$ sbx --cloud env run sbxenv.yaml upload.yaml
```

If the upload fails, the sandbox still exists. Finish the copy manually or
retrieve any work you need and remove the environment with
`sbx --cloud env rm sbxenv.yaml upload.yaml`. See
[Lifecycle commands](../configuration/environment-files.md#lifecycle) for
working directories, hook timing, and the variables available to host commands.
