---
title: Network policies and decisions
linkTitle: Network policies
description: Attach a narrowly scoped network policy and inspect sandbox egress decisions.
keywords: Docker Sandboxes, policies, network, egress, policy logs
weight: 90
---

Select the [Cloud connection](../connect.md#cloud) for the examples on this page. A policy shapes what a workload can reach. Choose sandbox-scoped policy when the rule belongs to one workload. Account-wide scope can affect every sandbox and should be used only for an account-wide decision. When policies apply together, a matching deny takes precedence over an allow.

## Create and attach a policy

This example creates a policy for attached sandboxes. Review the target and reuse the policy ID when creating the sandbox.

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{"display_name":"deny-example","applies_to":"attached_sandboxes",
           "rules":[{"decision":"deny","actions":["connect_tcp"],"targets":["example.com"]}]}' \
  "https://public-api.docker.com/v0/policies" | jq -r '.id'
```

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
box, err := client.Sandboxes.Create(ctx, "",
    sandbox.WithPolicyIDs(os.Getenv("POLICY_ID")),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

The SDK attaches existing policy IDs at sandbox creation. Creating, editing, and deleting policies uses HTTP.

{{< /tab >}}
{{< tab name="curl" >}}

```bash
jq -n --arg id "$POLICY_ID" '{policy_ids:[$id]}' |
  curl -fsS --include --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- "https://public-api.docker.com/v0/sandboxes"
```

{{< /tab >}}
{{< /tabs >}}

## Inspect what the sandbox enforces

Read the sandbox's network-policy resource for its effective rules. When investigating a denied request, check the per-sandbox decision log for the destination and reason. Account-scoped logs are also available where the deployment serves them.

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/policy-logs" | jq '.policy_logs'
```

Check [deployment features](operations.md#check-what-your-deployment-serves) and the operation schemas for available filtering and limits.

## HTTP operation reference

- [Get the network policy of a sandbox](/reference/api/sandboxes/latest/operations/getNetworkPolicy/)
- [List policy log entries](/reference/api/sandboxes/latest/operations/listPolicyLogs/)
- [List policies](/reference/api/sandboxes/latest/operations/listPolicies/)
- [Create a policy](/reference/api/sandboxes/latest/operations/createPolicy/)
- [Get a policy](/reference/api/sandboxes/latest/operations/getPolicy/)
- [Update a policy](/reference/api/sandboxes/latest/operations/updatePolicy/)
- [Delete a policy](/reference/api/sandboxes/latest/operations/deletePolicy/)
- [List policy log entries of a sandbox](/reference/api/sandboxes/latest/operations/listSandboxPolicyLogs/)
