---
title: Install Docker Offload without Docker Desktop
linktitle: Install without Docker Desktop
weight: 15
description: Install the Docker Offload CLI plugin on hosts that don't run Docker Desktop, using a package or a static archive.
keywords: offload, install, cli plugin, docker-offload, apt, rpm, standalone, linux, macos, windows
---

{{< summary-bar feature_name="Docker Offload" >}}

Docker Offload is a Docker CLI plugin, `docker-offload`. Docker Desktop includes
it. On a host without Docker Desktop, such as a Linux server or a CI runner,
install the plugin yourself using a package or a static archive.

## Prerequisites

- The Docker CLI. The Debian, Ubuntu, Fedora, and RHEL steps install it with the
  plugin. You don't need Docker Engine on the host, because your containers run
  in the cloud sandbox.
- A Docker account.
- A Docker Agentic Platform subscription. To subscribe, see
  [Signup and billing](/manuals/agentic-platform/signup.md).

## Install the plugin

{{< tabs >}}
{{< tab name="Debian and Ubuntu" >}}

1. Set up Docker's `apt` repository. Follow the repository steps for your
   distribution, then return here:

   - [Ubuntu](/manuals/engine/install/ubuntu.md#install-using-the-repository)
   - [Debian](/manuals/engine/install/debian.md#install-using-the-repository)

2. Install the Docker CLI and the Docker Offload plugin:

   ```console
   $ sudo apt-get update
   $ sudo apt-get install docker-ce-cli docker-offload-plugin
   ```

{{< /tab >}}
{{< tab name="Fedora and RHEL" >}}

1. Set up Docker's `rpm` repository. Follow the repository steps for your
   distribution, then return here:

   - [Fedora](/manuals/engine/install/fedora.md#set-up-the-repository)
   - [RHEL](/manuals/engine/install/rhel.md#set-up-the-repository)

2. Install the Docker CLI and the Docker Offload plugin:

   ```console
   $ sudo dnf install docker-ce-cli docker-offload-plugin
   ```

   The first time you install from the repository, `dnf` asks you to accept
   Docker's GPG key.

{{< /tab >}}
{{< tab name="macOS and Linux archive" >}}

1. Download the `.tgz` archive for your platform and its `.sha256` file:

   ```text
   https://download.docker.com/<OS>/static/stable/<ARCH>/offload/docker-offload-plugin_<VERSION>.tgz
   https://download.docker.com/<OS>/static/stable/<ARCH>/offload/docker-offload-plugin_<VERSION>.tgz.sha256
   ```

   Use `linux` or `mac` for `<OS>`, and `x86_64` or `aarch64` for `<ARCH>`.
   `<VERSION>` has no leading `v`.

   There's no `latest` path. Each version has its own files.

2. In the directory that holds the download, verify the checksum:

   ```console
   $ shasum -a 256 -c docker-offload-plugin_<VERSION>.tgz.sha256
   ```

3. Extract the archive and copy the plugin to a Docker CLI plugin directory:

   ```console
   $ tar -xzf docker-offload-plugin_<VERSION>.tgz
   $ mkdir -p ~/.docker/cli-plugins
   $ cp cli-plugins/docker-offload ~/.docker/cli-plugins/
   $ chmod +x ~/.docker/cli-plugins/docker-offload
   ```

   If `DOCKER_CONFIG` is set, use `cli-plugins` inside that directory instead of
   `~/.docker`.

{{< /tab >}}
{{< tab name="Windows archive" >}}

1. Download the `.zip` archive for your platform and its `.sha256` file:

   ```text
   https://download.docker.com/win/static/stable/<ARCH>/offload/docker-offload-plugin_<VERSION>.zip
   https://download.docker.com/win/static/stable/<ARCH>/offload/docker-offload-plugin_<VERSION>.zip.sha256
   ```

   Use `x86_64` or `aarch64` for `<ARCH>`. `<VERSION>` has no leading `v`.

   There's no `latest` path. Each version has its own files.

2. In the directory that holds the download, verify the checksum:

   ```powershell
   (Get-FileHash docker-offload-plugin_<VERSION>.zip -Algorithm SHA256).Hash
   ```

   Compare the output with the hash in the `.sha256` file.

3. Extract the archive and copy `cli-plugins\docker-offload.exe` to one of these
   directories:

   - For your user: `%USERPROFILE%\.docker\cli-plugins\`. If `DOCKER_CONFIG` is
     set, use `cli-plugins` inside that directory.
   - For all users: `%ProgramFiles%\Docker\cli-plugins\`.

{{< /tab >}}
{{< /tabs >}}

## Verify the installation

```console
$ docker offload version
```

If Docker doesn't recognize the `offload` command, check that the plugin is in a
Docker CLI plugin directory and, on macOS and Linux, that it's executable.

## Create a sandbox

Docker Offload uses your Docker account for authentication. Sign in with
`docker login`, then create your sandbox:

```console
$ docker login
$ docker offload create
```

To continue, see the [quickstart](quickstart.md#step-1-create-a-cloud-sandbox).

## Supported platforms

Packages are built for `amd64` and `arm64` on:

- Debian 12 and 13
- Ubuntu 22.04, 24.04, 26.04, and 26.10
- AlmaLinux 8, 9, and 10
- CentOS Stream 9 and 10
- Fedora 43, 44, and 45
- Oracle Linux 8, 9, and 10
- RHEL 8, 9, and 10
- Rocky Linux 8, 9, and 10

Static archives are available for macOS, Linux, and Windows on `amd64` and
`arm64`.

## Update or remove the plugin

If you installed the plugin from a package, `apt-get upgrade` or `dnf upgrade`
updates it along with your other packages. To remove it:

```console
$ sudo apt-get remove docker-offload-plugin
$ sudo dnf remove docker-offload-plugin
```

Use the command for your package manager.

If you installed from an archive, update by copying the new version's
`cli-plugins/docker-offload` over the installed file. To remove it, delete that
file from the `cli-plugins` directory you installed it into.
