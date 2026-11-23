---
title: Install Docker Sandboxes
linkTitle: Install
weight: 10
description: Install the sbx CLI on macOS, Windows, or Linux and sign in to Docker Sandboxes.
keywords: sandbox, sbx, install, macOS, Windows, Linux, Ubuntu
aliases:
  - /ai/sandboxes/install/
---

Install the `sbx` CLI to run AI coding agents in local or cloud sandboxes. You
don't need Docker Desktop or Docker Engine to use `sbx`. Cloud sandboxes require
version 0.45.0 or later for the workflows in these guides.

## Prerequisites

The operating system and processor requirements apply to the CLI installation.
Hypervisor and KVM setup is required only to run local sandboxes. For cloud
account requirements, see [Cloud sandboxes](cloud/_index.md#prerequisites).

### macOS

- macOS Sonoma version 14 or later
- Apple silicon

### Windows

- Windows 11
- A 64-bit Intel or AMD processor
- Windows Hypervisor Platform for local sandboxes

To run local sandboxes, open an elevated PowerShell prompt and turn on Windows
Hypervisor Platform:

```powershell
Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All
```

### Linux

- Ubuntu 24.04 or later
- A 64-bit Intel or AMD processor, or a 64-bit Arm processor
- For local sandboxes, KVM hardware virtualization supported and turned on by
  the CPU, and your user account in the `kvm` group

To run local sandboxes inside a virtual machine or virtual desktop
infrastructure environment, the environment must support nested virtualization.
Cloud sandboxes don't require this setup.

For local sandboxes, verify that KVM is available:

```console
$ lsmod | grep kvm
```

A working setup shows `kvm_intel`, `kvm_amd`, `kvm_arm64`, or `kvm` in the
output. If the output is empty, run `kvm-ok` for diagnostics. The local sandbox
runtime requires KVM to start.

Add your user to the `kvm` group:

```console
$ sudo usermod -aG kvm $USER
```

Sign out and back in, or run `newgrp kvm`, for the group change to take effect.

### Network requirements

If your organization restricts outbound network access with a firewall or
proxy, allow these domains so that `sbx` can
authenticate, pull images, and report diagnostics for local sandboxes.
Cloud operations also connect to `https://api.sandboxes-cloud.docker.com`.

| Domain                                               | Description             |
| ---------------------------------------------------- | ----------------------- |
| `https://login.docker.com`                           | Authentication          |
| `https://hub.docker.com`                             | Docker Hub              |
| `https://api.docker.com`                             | Docker API              |
| `https://marlin-2.docker.com`                        | Telemetry               |
| `https://marlin-api.docker.com`                      | Telemetry               |
| `https://registry-1.docker.io`                       | Docker pull/push        |
| `https://auth.docker.io`                             | Registry authentication |
| `https://dhi.io`                                     | Docker Hardened Images  |
| `https://sbx-diagnostics.s3.us-east-1.amazonaws.com` | Diagnostics upload      |
{aria-label="Domains used by the Docker Sandboxes CLI"}

## Install on macOS

Install `sbx` using Homebrew:

```console
$ brew trust docker/tap
$ brew install docker/tap/sbx
```

## Install on Windows

### Install for the current user

Install `sbx` using Windows Package Manager:

```powershell
winget install -h Docker.sbx
```

WinGet installs the per-user `DockerSandboxes.msi` package in
`%LOCALAPPDATA%\DockerSandboxes` and adds its `bin` directory to your user
`PATH`. You can install it without administrator privileges.

### Install for all users

For administrator-managed deployments, download
`DockerSandboxesMachine.msi` from the
[Docker Sandboxes releases](https://github.com/docker/sbx-releases/releases).
From an elevated PowerShell prompt, install the package silently:

```powershell
msiexec.exe /i DockerSandboxesMachine.msi /quiet
```

The machine-wide package installs in `%ProgramFiles%\DockerSandboxes` and adds
its `bin` directory to the system `PATH`.

A machine-wide upgrade might require restarting Windows if an `sbx` daemon in
another user's session is using the installed files.

## Install on Ubuntu

> [!NOTE]
>
> Docker does not test or support Docker Sandboxes on Ubuntu derivatives, such
> as Linux Mint and Pop!_OS. The convenience script can configure an incorrect
> package repository on these distributions.

You can install `sbx` with Docker Engine or install only the `sbx` package.

### Install Docker Engine and SBX

Run Docker's convenience script with `SBX=1` to install Docker Engine and the
`docker-sbx` package together:

```console
$ curl -fsSL https://get.docker.com | sudo SBX=1 sh
```

### Install SBX only

To install `sbx` without Docker Engine on the host, add Docker's `apt`
repository and install the `docker-sbx` package:

```console
$ curl -fsSL https://get.docker.com | sudo REPO_ONLY=1 sh
$ sudo apt install docker-sbx
```

## Install from release artifacts

To install `sbx` from a package or archive, follow the
[manual installation instructions](https://github.com/docker/sbx-releases#manual-install-from-release-artifacts).
The availability of a Linux release artifact does not indicate that Docker
tests or supports the corresponding distribution.

## Model service binary

Every installation method puts `llmman`, the
[bundled model service](configuration/models.md#bundled-model-service), in the
same directory as `sbx`. The Homebrew cask doesn't link it onto your `PATH`. To
run `llmman` yourself, use the path from this table or add its directory to
your `PATH`:

| Install method | Location |
| --- | --- |
| Homebrew on macOS | `$(brew --caskroom)/sbx/<VERSION>/Sbx.app/Contents/MacOS/llmman`, next to the app's `sbx`. Not linked into Homebrew's `bin` directory. |
| Windows, current user | `%LOCALAPPDATA%\DockerSandboxes\bin\llmman.exe` |
| Windows, all users | `%ProgramFiles%\DockerSandboxes\bin\llmman.exe` |
| `.deb` and `.rpm` packages | `/usr/bin/llmman` |
| Linux archive and install script | `<PREFIX>/bin/llmman`, by default `~/.docker/sbx/bin/llmman` |

If you install `llmman` with its own Homebrew formula
(`llmmanorg/tap/llmman`), that copy is separate from the one `sbx` runs.

## Sign in

Sign in to Docker:

```console
$ sbx login
```

The command opens a browser for Docker OAuth. See [Why do I need to sign in?](/manuals/sandboxes/faq.md#why-do-i-need-to-sign-in)
for how Docker Sandboxes uses your account.

For CI or headless environments without a browser, see
[Sign in with a personal access token](workflows/automation.md).

If you're following [Get started with Docker Sandboxes](/manuals/sandboxes/get-started.md#start-locally),
return to the walkthrough to choose an agent. For launch commands and model
options, see [Launch a coding agent with the CLI](start.md).
