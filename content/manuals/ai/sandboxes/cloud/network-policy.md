---
title: Manage cloud network policy
linkTitle: Network policy
description: Control outbound connections from Docker cloud sandboxes with personal account, organization, and sandbox-level network rules.
keywords: docker sandboxes, cloud network policy, sbx cloud, allow network, deny network
weight: 40
---

Cloud network policy controls outbound connections from cloud sandboxes. Use
`sbx --cloud policy` to manage personal account rules, edit the rules you set for
an individual sandbox, and check which rules the sandbox enforces.

> [!IMPORTANT]
>
> After a move to the cloud, the sandbox uses the destination's network policy.
> Configure any sandbox-specific rules for the cloud and verify access with
> connection checks and policy logs.

## Understand policy scope

- In a personal account, account-level `sbx --cloud policy` edits manage your
  cloud network policy in Docker governance. You can also use Docker Home if
  your account has access to the policy editor. Configure
  [local sandbox rules](/manuals/ai/governance/local/_index.md) separately.
- In an organization account, administrators edit shared network policies in
  [Docker Home](https://app.docker.com). Select the organization, then go to
  **AI Platform** > **Network access**. See
  [Edit or delete a policy](/manuals/ai/governance/organization/policies/create-manage.md#edit-or-delete-a-policy).
- For an individual sandbox, you can set rules at creation. Agents and kits can
  also supply rules. An allow rule you add can't override an applicable
  organization restriction. Matching deny rules take precedence over allow rules.

The governed cloud CLI supports destination patterns, such as hostnames and
ports. HTTP method and path rules, `--protocol`, and governance profiles
require local sandbox policy.

For accounts that still use legacy cloud network policy, see
[Resolve migration problems](#resolve-migration-problems).

## Initialize account policy

Set the personal account policy to `allow-all`, `balanced`, or `deny-all`.

```console
$ sbx --cloud policy init deny-all
```

The default applies to cloud sandboxes that use your personal account policy.
Setting `deny-all` with an empty allow and deny list writes an explicit deny
of every destination.

The `balanced` preset sets `deny-all` as the default and adds allow rules for
common development services.

You can run `init` again to change the default. Use `reset` first if you want to
replace your existing rules.

## Add network rules

Add an exception to your personal account policy.

```console
$ sbx --cloud policy allow network api.github.com:443
```

### Create a sandbox with network rules

Starting with `sbx` 0.56.0, you can create a sandbox with editable network rules
if your personal cloud network policy is in Docker governance or you sign in as
a member of an organization that supports governed cloud network rules. Use
`--allow-network` or `--deny-network` when you create the sandbox. This example
allows GitHub API access and denies `example.com`.

```console
$ sbx --cloud create --name cloud-project \
    --allow-network api.github.com:443 \
    --deny-network example.com claude
```

Cloud Sandboxes creates a policy for these rules, and `sbx` marks it so that it
can find the policy for later edits. If the CLI warns that it couldn't mark the
policy, the sandbox keeps its rules. The warning directs you to Docker Home,
where editing options depend on your account.

### Edit a sandbox's network rules

Use `--sandbox` with the sandbox name or ID to allow, deny, or remove a
destination in the policy `sbx` marked at creation.

```console
$ sbx --cloud policy allow network --sandbox cloud-project registry.npmjs.org:443
$ sbx --cloud policy deny network --sandbox cloud-project example.org
$ sbx --cloud policy rm network --sandbox cloud-project --resource example.com
```

Keep at least one rule in the policy. To replace the last rule, add its
replacement first. Use presets and resets for personal account policy.

Editing requires a marked policy. If the sandbox was created with an earlier
CLI, through another client, or without `--allow-network` or `--deny-network`,
create a sandbox with those flags to manage its rules from `sbx`.

A running sandbox picks up edits within a few minutes. Start a stopped sandbox
before checking its policy.

## Inspect network policy

Run `policy ls` to see the account policy. Pass a running sandbox's name or ID
as an argument to see the policy it enforces, including rules from all
applicable policies.

```console
$ sbx --cloud policy ls
$ sbx --cloud policy ls cloud-project
```

To verify that the changes have taken effect, test an allowed and a blocked
destination from the sandbox, then review the connection decisions.

```console
$ sbx --cloud exec cloud-project curl -I --max-time 10 https://registry.npmjs.org
$ sbx --cloud exec cloud-project curl -I --max-time 10 https://example.org
$ sbx --cloud policy log cloud-project
```

These records describe cloud network policy decisions. They aren't Docker AI
Governance organization audit logs.

## Remove network rules

Remove a personal account rule by its pattern, from whichever allow or deny
list contains it.

```console
$ sbx --cloud policy rm network --resource api.github.com:443
```

Use `policy reset` to reset your personal account policy.

```console
$ sbx --cloud policy reset
```

Reset replaces only your personal account network rules with an allow for every
host. The command asks for confirmation and prints the default stored by the
server after the reset. Use `--force` in scripts. The command doesn't restart
the local daemon.

Running cloud sandboxes that use your personal account policy pick up
account-level changes within a few minutes.

## Resolve migration problems

Cloud commands automatically migrate eligible personal accounts from legacy
cloud network policy to Docker governance. If a command reports that migration
is blocked, follow its warning to resolve the conflict, then run the command
again. For example, conflicting Docker governance rules or existing sandboxes
that still rely on the legacy policy can block migration. Manage Docker
governance rules in [Docker Home](https://app.docker.com).

Until migration completes, cloud policy commands for the personal account use
the legacy policy store. In that store, `policy reset` removes the custom
account policy and returns to the platform default.
