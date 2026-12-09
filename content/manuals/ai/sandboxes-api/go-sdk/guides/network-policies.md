---
title: Network policies and decisions
linkTitle: Network policies
description: Attach a narrowly scoped network policy and inspect sandbox egress decisions.
keywords: Docker Sandboxes, policies, network, egress, policy logs
weight: 90
aliases:
  - /ai/sandboxes-api/guides/network-policies/
---

A network policy controls what a Cloud sandbox can reach. Choose a
sandbox-scoped policy when a rule applies to one workload. Account-wide
rules can affect every sandbox in the account. When several policies apply,
a matching deny rule takes precedence.

## Attach a policy

[Connect to Cloud](../../connect.md#cloud) and find the ID of an
[existing policy](/reference/api/sandboxes/latest/operations/listPolicies/).
Pass that ID as `policyID` when you create the sandbox.

```go
box, err := sandbox.CreateSandbox(ctx, sandbox.WithPolicyIDs(policyID))
if err != nil {
    return err
}
fmt.Println(box.ID())
```

To [create a policy](/reference/api/sandboxes/latest/operations/createPolicy/)
or [see which rule applied](/reference/api/sandboxes/latest/operations/listSandboxPolicyLogs/),
use the HTTP API.
