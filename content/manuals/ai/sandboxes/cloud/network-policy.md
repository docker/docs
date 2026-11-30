---
title: Manage cloud network policy
linkTitle: Network policy
description: Control outbound connections from Docker cloud sandboxes with account-level and sandbox-level allow and deny network rules.
keywords: docker sandboxes, cloud network policy, sbx cloud, allow network, deny network
weight: 40
---

Cloud network policy controls outbound connections from cloud sandboxes. For
accounts enabled for migration, cloud commands attempt to move the account
network policy into Docker governance. After the move, `sbx --cloud policy`
edits your Docker governance policy. The CLI directs you to
https://app.docker.com to manage that policy or resolve conflicts that prevent
the move. Accounts that haven't moved continue to use the legacy cloud policy
store.

> [!IMPORTANT]
>
> Local policy configuration isn't copied to cloud sandboxes. Configure cloud
> rules with `sbx --cloud policy` and verify network access using connection
> checks and policy logs.

## Understand policy scope

Your account policy supplies the default for cloud sandboxes. After migration,
account-level edits change the signed-in user's Docker governance policy.
Organization account policy cannot be edited with `sbx`. A sandbox can also
have rules of its own. Matching deny rules take precedence over allow rules
across the applicable policies.

For migrated accounts, set sandbox-specific rules at creation. The CLI rejects
later edits with `--sandbox`. Accounts using the legacy store can still edit
sandbox-specific policies after creation.

Cloud creation uses cloud account policy, network rules passed to the command,
and network access declared by the agent or kit. Both `sbx --cloud create` and
`sbx --cloud run` leave local network and organization policies on the host.
Moving a local sandbox to the cloud works the same way, except that rules you
added locally don't transfer.

Define the intended policy for your cloud sandboxes. After creation, inspect the
configured rules and [verify connection decisions](#inspect-network-policy).

## Initialize account policy

Set the account policy to `allow-all`, `balanced`, or `deny-all`:

```console
$ sbx --cloud policy init deny-all
```

The default applies to your cloud sandboxes in the Docker account. You can add
rules after initialization or specify initial rules when creating a sandbox.
In the legacy store, a deny-all default still permits destinations allowed by
applicable sandbox or agent-kit rules. In Docker governance, setting deny-all
with no allow or deny rules writes an explicit deny of every destination.

The `balanced` preset sets deny-all as the default and adds allow rules for
common development services. For accounts using the legacy store, set a
default for one sandbox with
`sbx --cloud policy init deny-all --sandbox cloud-project`.

You can run `init` again to change the default. Existing allow and deny rules
remain in place. Use `reset` to remove account rules before choosing another
preset.

## Add network rules

Add an account-level exception:

```console
$ sbx --cloud policy allow network api.github.com:443
```

For accounts using the legacy store, scope a rule to one sandbox:

```console
$ sbx --cloud policy allow network api.anthropic.com:443 \
    --sandbox cloud-project
```

Deny rules take precedence when the same destination matches both an allow
rule and a deny rule.

Cloud rules match network destinations. HTTP method and path restrictions,
`--protocol`, and local governance profiles aren't supported.

You can also add initial rules while creating a sandbox:

```console
$ sbx --cloud create --name cloud-project \
    --allow-network api.github.com:443 \
    --deny-network example.com claude
```

For migrated accounts, creation-time rules are installed before the sandbox
boots. On the legacy route, rules are written after creation, except when a
kit boots its own template and carries the rules with the create request.
Uploaded kits sent with the create request have their network access bound by
the cloud service.

## Inspect network policy

Inspect your account policy or a sandbox's configured policy:

```console
$ sbx --cloud policy ls
$ sbx --cloud policy ls cloud-project
```

For migrated accounts, these commands show the policy in effect. The sandbox
view requires a running sandbox because the cloud service holds its installed
policy only while it runs. In the legacy store, the sandbox view shows its
policy document, or your account default when the sandbox has no policy
document. That legacy view does not show the complete combination of
applicable rules.

To verify enforcement, attempt the connection from the sandbox, then review
the connection decisions:

```console
$ sbx --cloud exec cloud-project curl -I https://api.github.com
$ sbx --cloud policy log cloud-project
```

These records describe cloud network policy decisions. They aren't Docker AI
Governance organization audit logs.

## Remove network rules

Remove an account rule by its pattern, from whichever allow or deny list
contains it. The sandbox-scoped command applies only to the legacy store:

```console
$ sbx --cloud policy rm network --resource api.github.com:443
$ sbx --cloud policy rm network --sandbox cloud-project --resource api.anthropic.com:443
```

Reset the account policy:

```console
$ sbx --cloud policy reset
```

For migrated accounts, reset replaces the Docker governance network rules with
an allow for every host. In the legacy store, reset removes the custom account
policy and returns to the platform default. Sandbox-specific policies remain
in place.

The command asks for confirmation and prints the default stored by the server
after the reset. Use `--force` in scripts. The local daemon is unaffected.
