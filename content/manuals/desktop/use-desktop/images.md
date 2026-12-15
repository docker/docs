---
description: Understand what you can do with the Images view on Docker Dashboard
keywords: Docker Dashboard, manage, containers, gui, dashboard, images, user manual
title: Explore the Images view in Docker Desktop
linkTitle: Images
weight: 20
---


The **Images** view displays a list of your Docker images and allows you to run an image as a container, pull the latest version of an image from Docker Hub, and inspect images.


## Manage your images

Use the **Search** field to search for any specific image.

{{< tabs >}}
{{< tab name="New UI" >}}

Select the checkbox on one or more images to select them, then use the bulk **Delete** action to remove them all at once.

The **Disk** tab in the **Resources** view provides a detailed look at how much disk usage your images take up and what is safe to reclaim.

{{< /tab >}}
{{< tab name="Classic UI" >}}

You can sort images by:

- In use
- Unused
- Dangling

An unused image is an image that isn't used by any running or stopped container. An image becomes dangling when you build a new version of the image with the same tag.

Select the **Columns** icon to choose which columns are displayed, and toggle each one on or off according to your preference. By default, the grid shows:

- Tag
- Image ID
- Date created
- Size of the image.

A status icon next to each image indicates whether it's **In use** or **Unused**. Hover over an image's name, tag, or ID to reveal a copy-to-clipboard button. An architecture warning chip (for example, `amd64`) appears next to an image's name when it's running under emulation, which can cause poor performance or failures.

Above the grid, a header shows the total number of images, the disk space they use, and when this information was last refreshed.

Select the checkbox on one or more images to select them, then use the bulk **Delete** action to remove them all at once. In the classic UI, while images are selected, the toolbar shows how much disk space you'd reclaim by deleting them.

If Gordon is available, each image row can surface AI-suggested diagnostic questions and flag issues, such as an image being dangling, unused, or unusually large.

{{< /tab >}}
{{< /tabs >}}

## Run an image as a container

Select the image from the list, select the **More options** button and select **Run**. In the classic UI, hover over the image and select **Run**.

When prompted you can either:

- Specify a name, port, volumes, environment variables and select **Run**
- Select **Run** without specifying any optional settings.

## Inspect an image

To inspect an image, select the image row. In the new UI, the image's detail page has **Info** and **Used by** tabs:

- The **Info** tab shows the repository, architecture, size, creation date, `CMD`, `ENTRYPOINT`, exposed ports, environment variables, and labels.
- The **Used by** tab lists the containers using this image.

In the classic UI, the detail page shows:

- Image ID
- Date the image was created
- Size of the image
- Layers making up the image
- Base images used
- Vulnerabilities found
- Packages inside the image

In the classic UI, you can also select **View container usage** to jump to the Containers view, filtered to containers using that image.

## Pull the latest image from Docker Hub

Select the image from the list, select the **More options** button and select **Pull**.

> [!NOTE]
>
> The repository must exist on Docker Hub in order to pull the latest version of an image. You must be signed in to pull private images.

## Push an image to Docker Hub

Select the image from the list, select the **More options** button and select **Push to Hub**.

> [!NOTE]
>
> You can only push an image to Docker Hub if the image belongs to your Docker ID or your organization. That is, the image must contain the correct username/organization in its tag to be able to push it to Docker Hub.

## Remove an image

To remove an individual image, select the bin icon on its row. To remove several at once, select their checkboxes and use the bulk **Delete** action.

> [!NOTE]
>
> To remove an image used by a running or a stopped container, you must first remove the associated container.

## My Hub tab

> [!IMPORTANT]
>
> This tab is only available in the classic UI. In the new UI, use the search interface to pull images from Hub.

The **Local** and **My Hub** tabs near the top toggles between viewing images in your local image store,
and images in remote Docker Hub repositories that you have access to.

Switching to the **My Hub** tab prompts you to sign in to your Docker Hub account, if you're not already signed in.
When signed in, it shows you a list of images in Docker Hub organizations and repositories that you have access to.

Select an organization from the drop-down to view a list of repositories for that organization.

If you have enabled [Docker Scout](../../scout/_index.md) on the repositories,
image analysis results appear next to the image tags.

Hovering over an image tag reveals two options:

- **Pull**: Pull the latest version of the image from Docker Hub.
- **View in Hub**: Open the Docker Hub page and display detailed information about the image.

## Additional resources

- [What is a container image?](https://docs.docker.com/learn/content/what-is-a-container/)
