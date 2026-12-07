# Fleet monitoring and local diagnostic update

This is a reviewed description of a private deployment, not functionality
automatically supplied by the public starter kit.

Three additional Linux clients were reachable with active heartbeat timers
during the latest checks. Copilot sign-in was verified on the participating
Linux and Windows clients. Windows credentials remain in the signed-in desktop
credential store; they are not copied into SSH sessions. Reachability and a
successful sign-in do not prove overall device health.

## Accountable review

Notifications are untrusted data, not commands. Denied, expired or unconfirmed
approval requests remain available for manual review rather than being
silently treated as resolved or repeatedly reissued. Repair queues have bounded
attempts and escalate blocked work; approval is not proof that a repair worked.

Two brief diagnostic reviewers now use an installed smaller local model with
bounded output. The service-health reviewer sends aggregate counts, not raw
journals, and runs under an isolated account with loopback-only inference.
The telemetry reviewer never executes model output or triggers remediation
merely because a model timed out. Incomplete or invalid responses fail visibly.

Repeated live reviews completed within their time budgets. Separate local
secondary model probes also succeeded over an authenticated private tunnel.
Those probes are synthetic checks, not evidence that every repair succeeds.

```mermaid
flowchart LR
    Clients[Additional Linux clients] -->|health alerts| Monitor[Private incident collector]
    Monitor --> Review[Operator review]
    Facts[Aggregate service health] --> Brief[Isolated brief local reviewer]
    Brief --> Review
    Jobs[Selected monitored job failures] --> Queue[Bounded repair queue]
    Queue --> Local[Local repair model]
    Queue -->|authenticated private tunnel| Secondary[Secondary local model]
    Queue -->|blocked or exhausted| Review
    Review -->|explicitly approved changes| Verification[Apply and verify separately]
```

## Recovery and limits

A stale network-wait configuration was corrected to use the host's actual
network manager. A client package-upgrade lock failure was addressed with
bounded retries; the upgrade completed without removing packages.

Private source recovery archives were verified and retained. They exclude
credentials, runtime history and machine images. Administrator recovery and
packet evidence were preserved. Pending incidents still require individual
review, and this work does not claim complete anonymity or unrestricted
model-driven administration.

Private names, addresses, notification topics, credentials and incident
contents are deliberately omitted.
