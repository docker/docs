# syntax=docker/dockerfile:1
FROM debian:trixie-slim AS build
ARG TARGETARCH
# Match HUGO_VERSION in the root Dockerfile and use the checksums for that release.
ARG HUGO_VERSION=0.169.0
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates

RUN set -eu; \
    case "$TARGETARCH" in \
      amd64) sha256=c41672a0725d307758a132bc94a962e59760eb33f9ba08c991b81f9881d6fa7d ;; \
      arm64) sha256=5b190e5d2836c09efe25cc6249f70bde8a6c5331ef412a4c9137e9d5de89a515 ;; \
      *) echo "Unsupported architecture: $TARGETARCH" >&2; exit 1 ;; \
    esac; \
    archive="hugo_extended_${HUGO_VERSION}_linux-${TARGETARCH}.tar.gz"; \
    url="https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/${archive}"; \
    cd /tmp; \
    curl --proto '=https' --tlsv1.2 -fsSL -o "$archive" "$url"; \
    printf '%s  %s\n' "$sha256" "$archive" | sha256sum -c -; \
    mkdir -p /out/usr/local/bin; \
    tar -xzf "$archive" -C /out/usr/local/bin hugo; \
    /out/usr/local/bin/hugo version

FROM scratch
COPY --from=build --chown=0:0 /out/ /
