---
title: Find the local secret store
linkTitle: Local secret store
description: Find the credential store used by the CLI and troubleshoot keychain access on Linux and Windows.
keywords: docker sandboxes, sbx, local secret store, keychain, Linux, Windows
weight: 50
---

The store backing `sbx secret set` depends on your operating system and session.

- On macOS, `sbx` uses the system Keychain.
- On Windows, `sbx` uses Windows Credential Manager in desktop sessions.
- On Linux, `sbx` uses the Secret Service exposed by your desktop keyring, such
  as GNOME Keyring or KDE Wallet, when available.

If your Windows session has no access to Credential Manager, as can happen
with OpenSSH, `sbx login` and `sbx secret set` use a file store under
`%APPDATA%\com.docker.sandboxes`. The store relies on the permissions it
inherits from `%APPDATA%`. The desktop and OpenSSH stores are separate. Use
the same Windows account and type of session to manage the credentials you
saved. To replace a service secret, run `sbx secret set <SERVICE>`. To remove
it, run `sbx secret rm <SERVICE>`. The `sbx logout` command signs out of
Docker in the store available to that session.

On Linux hosts without a running Secret Service — headless servers and some WSL
setups — `sbx` falls back to a file under your user config directory
`$XDG_CONFIG_HOME/com.docker.sandboxes`, which defaults to
`~/.config/com.docker.sandboxes` when `$XDG_CONFIG_HOME` is unset. The fallback
is automatic and needs no configuration. When running as root, `sbx` ignores
`XDG_CONFIG_HOME` and uses `~/.config/com.docker.sandboxes` under root's
registered home directory. See
[Storage paths when running as root](../../faq.md#which-storage-paths-are-used-when-running-as-root).

When you store a secret this way, `sbx` reports that file permissions protect
it on disk.

`sbx` stores the file in a directory with `0700` permissions, the same
file-permission model used for `~/.docker/config.json`. Any user or process that
can read the file can retrieve the stored credentials, so treat the directory as
sensitive. Where available, prefer a keychain, which mediates access per
application.

If you start a Secret Service on the host later, `sbx` uses it when you store
secrets. On Ubuntu, install `gnome-keyring` separately if you want to use it.
The `docker-sbx` package lists it as a suggested dependency. On a headless
host, run the keyring daemon in a login session that unlocks it before
storing credentials.

Running `sbx reset` deletes local secrets along with local sandbox state.
