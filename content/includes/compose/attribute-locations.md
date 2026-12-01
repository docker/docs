Services, jobs, and init containers share many attributes. Each attribute is documented once, on one of the following pages.

| Page | Services | Jobs | `pre_start` init containers |
| ---- | :------: | :--: | :-------------------------: |
| [Container specification](/reference/compose-file/container-spec.md) | ✓ | ✓ | ✓ |
| [Workload specification](/reference/compose-file/workload-spec.md) | ✓ | ✓ | |
| [Services](/reference/compose-file/services.md) | ✓ | | |
| [Jobs](/reference/compose-file/jobs.md) | | ✓ | |

- The container specification covers the attributes of a single container, such as `image`, `command`, and `environment`.
- The workload specification covers how Compose builds, exposes, and health-checks a workload, which can be a service or a job, and whether it is included in a given run. It uses attributes such as `build`, `ports`, `healthcheck`, and `profiles`.

Some attributes are shared but behave differently for services and jobs: [`depends_on`](/reference/compose-file/workload-spec.md#depends_on), [`profiles`](/reference/compose-file/workload-spec.md#profiles), and [`extends`](/reference/compose-file/workload-spec.md#extends). The workload specification describes each difference.
