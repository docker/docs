---
title: OCI and Docker exporters
keywords: build, buildx, buildkit, exporter, oci, docker
description: >
  The OCI and Docker exporters package build results as image layouts
aliases:
  - /build/building/exporters/oci-docker/
---

By default, the `oci` exporter packages the build result as an
[OCI image layout](https://github.com/opencontainers/image-spec/blob/main/image-layout.md)
tar archive. The `docker` exporter packages the build result as a Docker image
layout.

The [`docker` driver](/manuals/build/builders/drivers/docker.md) doesn't support these exporters. You
must use `docker-container` or some other driver if you want to generate these
outputs.

## Synopsis

Build a container image using the `oci` and `docker` exporters:

```console
$ docker buildx build --output type=oci[,parameters] .
```

```console
$ docker buildx build --output type=docker[,parameters] .
```

The following table describes the available parameters:

| Parameter           | Type                                   | Default | Description                                                                                                                                    |
| ------------------- | -------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`              | String                                 |         | Specify image name(s)                                                                                                                          |
| `dest`              | String                                 |         | Output file for `tar=true`, or output directory for `tar=false`                                                                                |
| `tar`               | `true`,`false`                         | `true`  | Export a tar archive when `true`, or an unpacked image layout when `false`. Directory output requires `dest`                                   |
| `compression`       | `uncompressed`,`gzip`,`estargz`,`zstd` | `gzip`  | Compression type, see [compression][1]                                                                                                         |
| `compression-level` | `0..22`                                |         | Compression level, see [compression][1]                                                                                                        |
| `force-compression` | `true`,`false`                         | `false` | Forcefully apply compression, see [compression][1]                                                                                             |
| `oci-mediatypes`    | `true`,`false`                         |         | Use OCI media types in exporter manifests. Defaults to `true` for `type=oci`, and `false` for `type=docker`. See [OCI Media types][2]          |
| `annotation.<key>`  | String                                 |         | Attach an annotation with the respective `key` and `value` to the built image, see [annotations][3]                                            |
| `rewrite-timestamp` | `true`,`false`                         | `false` | Rewrite the file timestamps to the `SOURCE_DATE_EPOCH` value. See [build reproducibility][4] for how to specify the `SOURCE_DATE_EPOCH` value. |

[1]: _index.md#compression
[2]: _index.md#oci-media-types
[3]: #annotations
[4]: https://github.com/moby/buildkit/blob/master/docs/build-repro.md

If you omit `dest` in the default archive mode (`tar=true`), the `docker`
exporter loads the image into the Docker image store. See the
[image-loading example](_index.md#load-to-image-store). The `oci` exporter writes
the archive to standard output. Redirect the output to a file or pipe it to
another command.

To export an unpacked OCI image layout to a directory, set `tar=false` and
specify the directory with `dest`:

```console
$ docker buildx build --output type=oci,dest=./image-layout,tar=false .
```

## Annotations

These exporters support adding OCI annotation using `annotation` parameter,
followed by the annotation name using dot notation. The following example sets
the `org.opencontainers.image.title` annotation:

```console
$ docker buildx build \
    --output "type=<type>,name=<registry>/<image>,annotation.org.opencontainers.image.title=<title>" .
```

For more information about annotations, see
[BuildKit documentation](https://github.com/moby/buildkit/blob/master/docs/annotations.md).

## Further reading

For more information on the `oci` or `docker` exporters, see the
[BuildKit README](https://github.com/moby/buildkit/blob/master/README.md#docker-tarball).
