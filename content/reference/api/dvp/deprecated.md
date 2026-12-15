---
description: Deprecated Docker Verified Publisher API endpoints
keywords: deprecated
title: Deprecated Docker Verified Publisher API endpoints
linkTitle: Deprecated
weight: 3
---

This page provides an overview of endpoints that are deprecated in Docker Verified Publisher API.

## Endpoint deprecation policy

As changes are made to Docker there may be times when existing endpoints need to be removed or replaced with newer endpoints. Before an existing endpoint is removed it is labeled as "deprecated" within the documentation. After some time it may be removed.

## Deprecated endpoints

The following table provides an overview of the current status of deprecated endpoints:

**Deprecated**: the endpoint is marked "deprecated" and should no longer be used.

The endpoint may be removed, disabled, or change behavior in a future release.

**Removed**: the endpoint was removed, disabled, or hidden.

---

| Status     | Feature                                                                                               | Date       |
|------------|-------------------------------------------------------------------------------------------------------|------------|
| Deprecated | [Deprecate discovery and namespace data endpoints](#deprecate-discovery-and-namespace-data-endpoints) | 2026-12-15 |
| Deprecated | [Deprecate legacy login endpoint](#deprecate-legacy-login-endpoint)                                   | 2026-12-15 |
|            | [Create deprecation log table](#create-deprecation-log-table)                                         | 2025-06-27 |
---

### Deprecate discovery and namespace data endpoints

Deprecate the following endpoints. Use the
[Get namespace reports](/reference/api/dvp/latest/operations/getReports/) endpoint instead.

- `GET /`
- `GET /namespaces`
- `GET /namespaces/{namespace}`
- `GET /namespaces/{namespace}/pulls`
- `GET /namespaces/{namespace}/repos/{repo}/pulls`
- `GET /namespaces/{namespace}/pulls/exports/years`
- `GET /namespaces/{namespace}/pulls/exports/years/{year}/{timespantype}`
- `GET /namespaces/{namespace}/pulls/exports/years/{year}/{timespantype}/{timespan}`
- `GET /namespaces/{namespace}/pulls/exports/years/{year}/{timespantype}/{timespan}/{dataview}`
- `GET /repos/pulls`

---

### Deprecate legacy login endpoint

Deprecate `POST /v2/users/login`, replaced by
[Create access token](/reference/api/dvp/latest/operations/AuthCreateAccessToken/).

---

### Create deprecation log table

Reformat page

---