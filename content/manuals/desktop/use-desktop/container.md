---
description: Understand what you can do with the Containers view on Docker Dashboard
keywords: Docker Dashboard, manage, containers, gui, dashboard, images, user manual
title: Explore the Containers view in Docker Desktop
linkTitle: Containers
weight: 10
---

The **Containers** view lists all running and stopped containers and applications. It provides a clean interface to manage the lifecycle of your containers, interact with running applications, and inspect Docker objects—including Docker Compose apps.

Use the **Search** field to find a specific container or Compose project by name.

The toolbar also lets you show either all, running, or stopped containers.

Compose apps are grouped in the grid with an expand/collapse control. Selecting a project's checkbox selects or deselects all of its containers together.

## Container actions

Use the **Search** field to find a specific container by name.

From the **Containers** view, you can:
- Start, stop, pause, resume, or restart containers
- View the associated Docker image
- Delete containers
- Open the port exposed by the container in a browser
- Run a Compose project

From a Compose project's row, you get a similar set of actions scoped to the whole project: start/stop, pause, restart, view details, delete.

The **Disk** tab in the **Resources** view provides a detailed look at how much disk usage your containers take up and what is safe to reclaim.

In the classic UI:
- If [Gordon](/manuals/ai/gordon/_index.md) is available, each row can surface AI-suggested diagnostic questions and flag detected issues, such as "Container exited with an error" or "Container keeps restarting."
- You can monitor your containers' CPU and memory usage over time. This can help you understand if something is wrong with your containers or if you need to allocate additional resources. 

## Inspect a container

You can obtain detailed information about the container when you select it.

### Logs

Select **Logs** to view output from the container in real time. While viewing logs, you can:

- Use `Cmd + f`/`Ctrl + f` to open the search bar and find specific entries.
  Search matches are highlighted in yellow.
- Press `Enter` or `Shift + Enter` to jump to the next or previous search match
  respectively. 
- Use the **Copy** icon in the top right-hand corner to copy all the logs to
  your clipboard.
- Show timestamps
- Use the **Clear terminal** icon in the top right-hand corner to clear the
  logs terminal. Available in the classic UI.
- Select and view external links that may be in your logs. 

You can refine your view by:

- Filtering logs for specific containers, if you're running a multi-container application.
- Using regular expressions or exact match search terms

### Info

Select **Info** (**Inspect** in the classic UI) to view low-level information about the container. It displays the local path, version number of the image, SHA-256, port mapping, and other details.

### Stats

The **Stats** tab displays information about a container's resource utilization. You can see how much CPU, memory, network and disk space your container is using over time. The **Resources** view in the left-hand sidebar offers stats on your total usage from all your running containers.

### Shell

If you have not enabled Docker Debug in settings, the **Shell** tab is shown (**Exec** tab in the classic UI). It lets you quickly run commands within your running container.

Using the **Shell** tab is the same as running one of the following commands:

- `docker exec -it <container-id> /bin/sh`
- `docker exec -it <container-id> cmd.exe` when accessing Windows containers

For more details, see the [`docker exec` CLI reference](/reference/cli/docker/container/exec/).

If you have enabled Docker Debug in settings, or toggled on **Debug mode** to the right of the tab options, the **Debug** tab displays. 

Debug mode has several advantages, such as:

- A customizable toolbox. The toolbox comes with many standard Linux tools
  pre-installed, such as `vim`, `nano`, `htop`, and `curl`. For more details, see the [`docker debug` CLI reference](/reference/cli/docker/debug/).
- The ability to access containers that don't have a shell, for example, slim or
  distroless containers.

To use debug mode:

- In the new UI, select the container, then turn on the **Debug mode** toggle on the **Shell** tab.
- In the classic UI, select the container and then select the **Debug** tab.

To use debug mode by default, navigate to
the **General** tab in **Settings** and select the **Enable Docker Debug by
default** option.

### Files

Select **Files** to explore the filesystem of running containers. You
can also:

- See which files have been recently added, modified, or deleted
- Edit a file straight from the built-in editor
- Drag and drop files and folders between the host and the container
- Delete unnecessary files when you right-click on a file
- Download files and folders from the container straight to the host

## Additional resources

- [What is a container](https://docs.docker.com/learn/content/what-is-a-container/)
- [Run multi-container applications](https://docs.docker.com/learn/content/run-a-multi-container-app-with-compose/)
