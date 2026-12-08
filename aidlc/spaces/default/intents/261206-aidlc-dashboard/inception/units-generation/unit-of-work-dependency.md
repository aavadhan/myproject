# Unit Dependencies: AI-DLC V2 Dashboard

Upstream inputs: `components.md` (component dependencies), `unit-of-work.md`. This describes topology only; the build order is chosen in Delivery Planning.

## Dependency DAG

- U2 u2-start depends on U1 u1-core (frame, server, ProjectReader's active-folder switch), U4 u4-doctor (overall doctor result that can block Run AIDLC) and U7 u7-harnesses (current harness and how to open it).
- U3 u3-status depends on U1 u1-core (CommandRunner, ProjectReader, push channel).
- U4 u4-doctor depends on U1 u1-core (CommandRunner, result card).
- U5 u5-agents depends on U1 u1-core (ProjectReader) and U3 u3-status (lead agent for "Working now").
- U6 u6-commands depends on U1 u1-core (CommandRunner, confirm dialog).
- U7 u7-harnesses depends on U1 u1-core (ProjectReader, CommandRunner, confirm dialog).
- U8 u8-questions depends on U1 u1-core (ProjectReader) and U3 u3-status (current stage).
- U9 u9-approvals depends on U1 u1-core (CommandRunner, confirm dialog) and U3 u3-status (waiting stage, "Waiting for you" section).

```mermaid
graph TD
  U2[u2-start] --> U1[u1-core]
  U2 --> U4[u4-doctor]
  U2 --> U7[u7-harnesses]
  U3[u3-status] --> U1
  U4 --> U1
  U5[u5-agents] --> U1
  U5 --> U3
  U6[u6-commands] --> U1
  U7 --> U1
  U8[u8-questions] --> U1
  U8 --> U3
  U9[u9-approvals] --> U1
  U9 --> U3
```

Text fallback: every unit depends on u1-core. u2-start also depends on u4-doctor and u7-harnesses. u5-agents, u8-questions and u9-approvals also depend on u3-status. No cycles.

```yaml
units:
  - name: u1-core
    kind: service
    depends_on: []
  - name: u2-start
    kind: ui
    depends_on: [u1-core, u4-doctor, u7-harnesses]
  - name: u3-status
    kind: ui
    depends_on: [u1-core]
  - name: u4-doctor
    kind: ui
    depends_on: [u1-core]
  - name: u5-agents
    kind: ui
    depends_on: [u1-core, u3-status]
  - name: u6-commands
    kind: ui
    depends_on: [u1-core]
  - name: u7-harnesses
    kind: ui
    depends_on: [u1-core]
  - name: u8-questions
    kind: ui
    depends_on: [u1-core, u3-status]
  - name: u9-approvals
    kind: ui
    depends_on: [u1-core, u3-status]
```

## Integration Points

| From | To | What crosses |
|---|---|---|
| Every feature unit | u1-core | requests to run `aidlc` (CommandRun), file reads, server routes, shared page parts (confirm dialog, result card) |
| u3-status | u1-core | workflow snapshot changes pushed to the page |
| u2-start (ProjectLauncher) | u1-core (ProjectReader) | switch the active project folder after a successful Run AIDLC |
| u2-start | u4-doctor | overall doctor result (Pass, Warning, Problem) |
| u2-start | u7-harnesses | current harness name and how to open it |
| u5-agents | u3-status | lead agent of the current stage |
| u8-questions | u3-status | current stage |
| u9-approvals | u3-status | waiting stage and its "Waiting for you" section |
| u9-approvals (GateApproval) | u9-approvals (ApprovalTest) | the recorded go or no-go result |

Contract shapes are defined in Contract Design.

## Parallel Development Opportunities

Units with no edge between them could be built independently: u3-status, u4-doctor, u6-commands and u7-harnesses each need only u1-core; after u3-status, u5-agents, u8-questions and u9-approvals are independent of each other. In this project units are built one at a time (UQ2, no git), so these sets show where the order is free for Delivery Planning to choose, not work happening at once.

## Skeleton

Not applicable: the team does not build a walking skeleton (`team-practices.md`).
