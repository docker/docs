---
title: Settings policy reference
linkTitle: Settings policy
weight: 37
description: Reference for the Docker Sandboxes settings that settings policies can manage, and the setting states available for each type.
keywords: docker sandboxes, settings policy, sbx settings, managed settings, locked settings, AI Governance
---

This reference lists the Docker Sandboxes settings that
[settings policies](../organization/settings/_index.md) can manage, and the
setting states Docker Home offers for each type.

## Settings you can manage

| Setting in Docker Home                           | `sbx settings` key                       | Type    |
| ------------------------------------------------ | ---------------------------------------- | ------- |
| Host browser access                              | `browser.enabled`                        | Boolean |
| Claude in Chrome                                 | `claude.chrome`                          | Boolean |
| Claude Code Remote Control                       | `claude.remoteControl`                   | Boolean |
| Clipboard image paste                            | `clipboard.imagePaste`                   | Boolean |
| Clipboard text copy                              | `clipboard.textCopy`                     | Boolean |
| Clipboard text paste                             | `clipboard.textPaste`                    | Boolean |
| Clone origin from host source                    | `clone.originFromSource`                 | Boolean |
| Maximum pending outbound connections             | `egress.maxPendingConnections`           | Integer |
| Maximum pending outbound connections per sandbox | `egress.maxPendingConnectionsPerSandbox` | Integer |
| Stalled outbound connection timeout              | `egress.stalledConnectionTimeoutSeconds` | Integer |
| Local model server                               | `model.server.enabled`                   | Boolean |
| Allow sensitive host mounts                      | `mounts.allowSensitiveState`             | Boolean |
| Allow experimental features                      | `platform.allowExperimentalFeatures`     | Boolean |
| FUSE filesystem access                           | `sandbox.fuse`                           | Boolean |
| Credentials over plaintext HTTP                  | `secret.allowPlaintextHTTP`              | Enum    |
| Default custom secret headers                    | `secret.custom.defaultHeaders`           | List    |
| SSH agent forwarding                             | `ssh.agentForwardingEnabled`             | Boolean |
| SSH agent socket path                            | `ssh.agentSocketPath`                    | String  |
| SSH auto-create sandbox                          | `ssh.autoCreate`                         | Boolean |
| SSH default agent                                | `ssh.defaultAgent`                       | String  |
| SSH default template                             | `ssh.defaultTemplate`                    | String  |
| SSH workspace root                               | `ssh.workspaceRoot`                      | String  |

For what each setting does, see the
[settings reference](/manuals/ai/sandboxes/configuration/settings.md#settings-reference).
Settings that aren't in this table stay under each developer's control.

## Setting states by type

For a boolean setting, you pick the state and value together from one menu.
For what each state means, see
[Setting states](../organization/settings/_index.md#setting-states).

| Option                | State        | Value |
| --------------------- | ------------ | ----- |
| **Enabled (locked)**  | Locked       | On    |
| **Enabled**           | Default      | On    |
| **User defined**      | User defined | None  |
| **Disabled**          | Default      | Off   |
| **Disabled (locked)** | Locked       | Off   |
| **Not set**           | Not set      | None  |

For integer, string, enum, and list settings, you pick **Locked**,
**Default**, **User defined**, or **Not set**. **Locked** and **Default** then
ask for values:

| Type    | **Locked** asks for                                                                                         | **Default** asks for    |
| ------- | ----------------------------------------------------------------------------------------------------------- | ----------------------- |
| Integer | A number. To allow a range instead, select **Range**, then enter a minimum, a maximum, or both.              | A number                |
| String  | The values developers can choose from. If you allow one, that value applies.                                | A value                 |
| Enum    | The options developers can choose from. If you allow one, that option applies.                              | An option               |
| List    | The entries developers can include in their list                                                            | The entries in the list |

For example, locking **Credentials over plaintext HTTP** to **HTTPS only**
stops Docker Sandboxes from injecting host credentials into plaintext HTTP
requests.
