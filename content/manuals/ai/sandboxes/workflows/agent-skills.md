---
title: Share agent skills
linkTitle: Agent skills
weight: 40
description: Add skills from Git repositories or import them from supported host agents into a store shared with Docker Sandboxes.
keywords: docker sandboxes, sbx, agent skills, shared skills, git repository, claude code, codex, copilot, cursor, devin, droid
---

Shared agent skills let you install skills from Git repositories or import
skills from supported agents on your host for use in local sandboxes. `sbx`
keeps installed skills in a persistent store that survives sandbox deletion
and is shared by default with new sandboxes that run a supported agent: a
built-in agent such as `claude` or `codex`, or a v3 kit that declares where its
agent reads skills. Sandboxes created from a custom v1 or v2 kit don't receive
the store. See [Use shared skills with custom kits](#use-shared-skills-with-custom-kits).

> [!NOTE]
> Shared agent skills are experimental.

## Add skills from a repository

Add every skill from a Git repository:

```console
$ sbx skills add anthropics/skills
```

The repository must contain one or more valid `SKILL.md` files. You can use
GitHub `owner/repository` shorthand or a Git URL, including HTTPS and SSH URLs.

To add specific skills, use `--skill` with each name or pass a comma-separated
list:

```console
$ sbx skills add https://github.com/anthropics/skills --skill frontend-design --skill pdf
```

When a skill with the same name is already installed, `sbx` prompts before
replacing it. Use `--force` to replace existing skills without prompts.

## Manage installed skills

List the skills in the shared store:

```console
$ sbx skills ls
```

Update every skill installed from a repository:

```console
$ sbx skills update
```

To update specific skills, pass one or more names:

```console
$ sbx skills update frontend-design pdf
```

`sbx skills update` only refreshes skills installed with `sbx skills add`. To
refresh a skill imported from the host, run `sbx skills import` again. To manage
it with `sbx skills update`, install it from a repository instead.

Remove one or more installed skills:

```console
$ sbx skills rm frontend-design pdf
```

`sbx` asks for confirmation before removing skills that running agents may be
using. Use `--force` to skip confirmation in scripts.

## Import skills from the host

Preview the skills that `sbx` finds without copying them:

```console
$ sbx skills import --dry-run
```

The preview scans the host sources in the following order. The table also
shows where supported agents read the shared store inside the sandbox:

| Agent       | Host source         | Sandbox mount target          |
| ----------- | ------------------- | ----------------------------- |
| Codex and Devin | `~/.agents/skills` | `/home/agent/.agents/skills` |
| Claude Code | `~/.claude/skills`  | `/home/agent/.claude/skills`  |
| OpenCode | `~/.config/opencode/skills` | `/home/agent/.config/opencode/skills` |
| Copilot     | `~/.copilot/skills` | `/home/agent/.copilot/skills` |
| Cursor      | `~/.cursor/skills`  | `/home/agent/.cursor/skills`  |
| Droid       | `~/.factory/skills` | `/home/agent/.factory/skills` |

All imported skills go into the same store, regardless of their source. If
more than one source contains a skill with the same directory name, the skill
from the first source in the table wins and `sbx` warns about the others.

Copy the skills into the shared store:

```console
$ sbx skills import
```

Import copies each skill directory, including directories reached through a
symlink at the top level of a source. It skips symlinks inside skill directories
and loose files in the source directory. If a skill depends on linked files,
replace those links with files before importing it.

The final output reports the shared store path. The default locations are:

| Platform | Shared store path                                                           |
| -------- | --------------------------------------------------------------------------- |
| macOS    | `~/Library/Application Support/com.docker.sandboxes/sandboxes/agent-skills` |
| Linux    | `~/.local/state/sandboxes/sandboxes/agent-skills`                           |
| Windows  | `%LOCALAPPDATA%\DockerSandboxes\sandboxes\state\agent-skills`               |

On Linux, `sbx` uses `$XDG_STATE_HOME/sandboxes/sandboxes/agent-skills` when
`XDG_STATE_HOME` is set and you run it as an ordinary user. When running as
root on Unix, `sbx` uses the default path under root's registered home directory.
See [Storage paths when running as root](../faq.md#which-storage-paths-are-used-when-running-as-root).

When a skill already exists in the store, `sbx` prompts before replacing it.
Use `--force` to replace existing skills without prompts. Importing replaces
the complete skill directory rather than merging files. Run the import command
again when you want to copy updates from the host. If an import replaces a
repository-installed skill, `sbx` no longer associates that skill with its
repository, so `sbx skills update` won't refresh it.

## Use shared skills with custom kits

A sandbox receives the shared store only when Docker Sandboxes knows which
directory its agent reads skills from. That's the case in two situations:

- The sandbox runs a built-in agent, such as `claude` or `codex`. The table in
  [Import skills from the host](#import-skills-from-the-host) shows where each
  agent reads the store.
- The sandbox runs a v3 kit that declares the directory with the
  `com.docker.sandbox/agent-skills@1` capability.

A [v1 or v2 kit](../customize/kits-v2.md) can't declare that directory, so a
sandbox created from a custom v1 or v2 kit doesn't receive the store, even when
the kit runs Claude Code or Codex. `sbx skills` still adds and lists skills,
but the agent in that sandbox doesn't see them.

To use shared skills with a custom agent, write the kit in v3 and add an
`agent-skills@1` entry to its `capabilities` list. Set `path` to the absolute
directory where the agent reads skills:

```yaml
capabilities:
  - type: com.docker.sandbox/agent-skills@1
    config:
      path: /home/agent/.claude/skills
```

Declare the entry on the kit that supplies the agent, whether that kit is a
workload or a mixin. The kit gets read-only access by default. To let the
agent modify shared skills, set `mode: readwrite` in `config` and create the
sandbox with read-write access, for example with `--skills=readwrite`. The
sandbox gets write access only when both the kit and the sandbox allow it.

To convert a v1 or v2 kit, see
[Move an environment to v3](../customize/kits-v2.md#move-an-environment-to-v3).
For the `sbx` versions that support the capability, see
[Kit capability support](../customize/author/capabilities.md#support-by-capability).

## Shared store behavior

Running `sbx reset` clears the shared store.

Sandboxes created for a supported agent mount the shared store read-only by
default. These sandboxes mount the contents of the store each time they start,
so you can install skills before or after creating them.

Use `--skills` with `sbx run` or `sbx create` to choose the access mode when
creating a sandbox:

- `readonly`: Mount the store so the agent can read skills but cannot modify them.
- `readwrite`: Mount the store so the agent can read and modify shared skills.
- `off`: Omit the shared store mount.

For example, create a sandbox without the shared store:

```console
$ sbx run --skills=off claude
```

To change the default for future sandboxes, set
[`skills.defaultMode`](../configuration/settings.md#skillsdefaultmode) to `off`,
`readonly`, or `readwrite`:

```console
$ sbx settings set skills.defaultMode readonly
```

The mode is applied only when a sandbox is created. Upgrading `sbx` or changing
`skills.defaultMode` leaves existing sandbox mounts unchanged. Remove and
recreate a sandbox to change its mode. Sandboxes created without shared skills
also need to be recreated to mount the store.

> [!WARNING]
> A sandbox with `readwrite` access can modify skills that other sandboxes load,
> including sandboxes with `readonly` access. Read-only access prevents writes
> from that sandbox but does not isolate it from changes to the store. The store
> is dedicated sandbox state, so this does not by itself execute modified skills
> on your host. Use `--skills=off` when creating a sandbox to keep it outside
> this shared trust boundary.

Some agents scan for skills when a session starts. If installed skills don't
appear in an existing session, start another agent session.
