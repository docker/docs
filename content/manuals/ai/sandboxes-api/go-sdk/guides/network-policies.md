---
title: Network policies and decisions
linkTitle: Network policies
description: Attach a narrowly scoped network policy and inspect sandbox egress decisions.
keywords: Docker Sandboxes, policies, network, egress, policy logs
weight: 90
aliases:
  - /ai/sandboxes-api/guides/network-policies/
---

Select the [Cloud connection](../../connect.md#cloud) for the examples on this page. A policy shapes what a workload can reach. Choose sandbox-scoped policy when the rule belongs to one workload. Account-wide scope can affect every sandbox and should be used only for an account-wide decision. When policies apply together, a matching deny takes precedence over an allow.

## Attach a policy

Set `POLICY_ID` to an [existing policy](/reference/api/sandboxes/latest/operations/listPolicies/) before creating the sandbox.

```go
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithPolicyIDs(os.Getenv("POLICY_ID")),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

The SDK attaches existing policies at sandbox creation. Use the HTTP reference to [create a policy](/reference/api/sandboxes/latest/operations/createPolicy/) or [inspect sandbox policy decisions](/reference/api/sandboxes/latest/operations/listSandboxPolicyLogs/).
