---
title: Install Docker Offload without Docker Desktop
linktitle: Install without Docker Desktop
weight: 15
description: Install the Docker Offload CLI plugin on hosts that don't run Docker Desktop, using a package, Homebrew, or a static archive.
keywords: offload, install, cli plugin, docker-offload, apt, rpm, homebrew, brew, standalone, linux, macos, windows
---

{{< summary-bar feature_name="Docker Offload plugin" >}}

Docker Offload is a Docker CLI plugin, `docker-offload`. Docker Desktop includes
it. On a host without Docker Desktop, such as a Linux server or a CI runner,
install the plugin yourself using a package, Homebrew on macOS, or a static
archive.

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
{{< tab name="macOS (Homebrew)" >}}

1. Install the Docker Offload plugin from Docker's Homebrew tap:

   ```console
   $ brew install --cask docker/tap/docker-offload
   ```

   The cask links the plugin into `~/.docker/cli-plugins`. If a plugin is
   already there, for example from Docker Desktop or a manual install, the cask
   replaces it if it's older. If it's newer, the install stops: delete
   `~/.docker/cli-plugins/docker-offload`, then install again.

2. If `DOCKER_CONFIG` is set, Docker doesn't look in `~/.docker/cli-plugins`.
   Run `brew info --cask docker-offload` and follow its caveats to link the
   plugin into `$DOCKER_CONFIG/cli-plugins`.

> [!NOTE]
>
> Docker Desktop includes its own copy of the plugin. If Docker Desktop is
> installed and your plugin is older than the one Docker Desktop includes,
> Docker Desktop replaces your plugin with its copy. If your plugin is newer,
> Docker Desktop keeps it.

{{< /tab >}}
{{< tab name="macOS archive" >}}

1. Download the archive and its checksum file, then verify the checksum:

   ```console
   $ VERSION={{% param "offload_version" %}}
   $ ARCH=aarch64
   $ BASE=https://download.docker.com/mac/static/stable/$ARCH/offload
   $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz
   $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz.sha256
   $ shasum -a 256 -c docker-offload-plugin_$VERSION.tgz.sha256
   ```

   On a Mac with an Intel chip, set `ARCH=x86_64`.

2. Extract the archive and copy the plugin to a Docker CLI plugin directory:

   ```console
   $ tar -xzf docker-offload-plugin_$VERSION.tgz
   $ mkdir -p ~/.docker/cli-plugins
   $ cp cli-plugins/docker-offload ~/.docker/cli-plugins/
   $ chmod +x ~/.docker/cli-plugins/docker-offload
   ```

   If `DOCKER_CONFIG` is set, use `cli-plugins` inside that directory instead of
   `~/.docker`.

> [!NOTE]
>
> Docker Desktop includes its own copy of the plugin. If Docker Desktop is
> installed and your plugin is older than the one Docker Desktop includes,
> Docker Desktop replaces your plugin with its copy. If your plugin is newer,
> Docker Desktop keeps it.

{{< /tab >}}
{{< tab name="Linux archive" >}}

1. Download the archive and its checksum file, then verify the checksum:

   ```console
   $ VERSION={{% param "offload_version" %}}
   $ ARCH=$(uname -m)
   $ BASE=https://download.docker.com/linux/static/stable/$ARCH/offload
   $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz
   $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz.sha256
   $ sha256sum -c docker-offload-plugin_$VERSION.tgz.sha256
   ```

   `uname -m` prints `x86_64` or `aarch64`, which match the download paths.

2. Extract the archive and copy the plugin to a Docker CLI plugin directory:

   ```console
   $ tar -xzf docker-offload-plugin_$VERSION.tgz
   $ mkdir -p ~/.docker/cli-plugins
   $ cp cli-plugins/docker-offload ~/.docker/cli-plugins/
   $ chmod +x ~/.docker/cli-plugins/docker-offload
   ```

   If `DOCKER_CONFIG` is set, use `cli-plugins` inside that directory instead of
   `~/.docker`.

{{< /tab >}}
{{< tab name="Windows archive" >}}

1. Download the archive and its checksum file, then print the archive's hash:

   ```powershell
   $Version = "{{% param "offload_version" %}}"
   $Arch = "x86_64"
   $Base = "https://download.docker.com/win/static/stable/$Arch/offload"
   $File = "docker-offload-plugin_$Version.zip"
   Invoke-WebRequest "$Base/$File" -OutFile $File
   Invoke-WebRequest "$Base/$File.sha256" -OutFile "$File.sha256"
   (Get-FileHash $File -Algorithm SHA256).Hash
   ```

   On an Arm-based PC, set `$Arch = "aarch64"`. Compare the printed hash with the
   one in the `.sha256` file.

2. Extract the archive and copy `cli-plugins\docker-offload.exe` to one of these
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

## Update or remove the plugin

If you installed the plugin from a package, `apt-get upgrade` or `dnf upgrade`
updates it along with your other packages. To remove it:

```console
$ sudo apt-get remove docker-offload-plugin
$ sudo dnf remove docker-offload-plugin
```

Use the command for your package manager.

If you installed the plugin with Homebrew, update or remove it with `brew`:

```console
$ brew upgrade --cask docker-offload
$ brew uninstall --cask docker-offload
```

If you installed from an archive, update by copying the new version's
`cli-plugins/docker-offload` over the installed file. To remove it, delete that
file from the `cli-plugins` directory you installed it into.
