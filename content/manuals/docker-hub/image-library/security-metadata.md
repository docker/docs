---
description: Learn how Docker Hub shows the signatures, SBOMs, and provenance attestations attached to an image.
keywords: Docker Hub, Hub, security metadata, attestations, SBOM, provenance, signatures, supply chain
title: Security metadata
weight: 20
---

Docker Hub shows when an image carries security metadata, such as signatures,
software bills of materials (SBOMs), and provenance attestations. Use Docker
Hub to check what a publisher attached to an image before you pull it.

## Supported formats

Docker Hub finds security metadata that publishers attach in any of the
following ways:

- Attestation manifests that BuildKit embeds in the image index
- OCI referrers, such as the signed attestations that Docker Hardened Images
  use
- Attestations pushed as tags next to the image, such as a
  `sha256-<digest>.att` tag for each image digest
- Bitnami metadata tags, such as `latest-metadata`

## View security metadata

Docker Hub shows security metadata in the following places:

- Search results and repository listings: A shield icon marks images that have
  security metadata attached.
- Repository page: In the tag list, a green dot marks each tag that has
  security metadata. The security summary has its own **Tag** list and shows
  the number of items attached to the tag you select there.
- Tag page: The **Security metadata** tab lists each item attached to the tag.

To view the security metadata for a tag:

1. Go to the repository page on [Docker Hub](https://hub.docker.com).
1. In the security summary, select a tag from the **Tag** list.
1. Select **View security metadata**.

   The **Security metadata** tab opens.

1. Choose a view:

   - **Table**: Lists the type, digest, and size of each item. Expand a row to
     see its annotations.
   - **Raw**: Shows the descriptors as JSON.

## Verify security metadata

Docker Hub shows security metadata exactly as the publisher attached it. Docker
doesn't verify that a signature is valid or check who signed it.

To confirm that the metadata is authentic, verify it yourself with a tool such
as [cosign](https://github.com/sigstore/cosign) or
[ORAS](https://oras.land/). For Docker Hardened Images, see
[Verify a Docker Hardened Image](/manuals/dhi/how-to/verify.md).

## Add security metadata to your images

If you publish images, see [Attach security
metadata](/manuals/docker-hub/repos/manage/hub-images/push.md#attach-security-metadata)
to attach an SBOM and provenance attestations when you push.
