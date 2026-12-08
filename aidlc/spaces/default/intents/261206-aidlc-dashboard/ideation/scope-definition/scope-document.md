# Scope Document: AI-DLC V2 Dashboard

Upstream inputs: `intent-statement.md` (Intent Capture & Framing), `feasibility-assessment.md` and `constraint-register.md` (Feasibility & Constraints). SQ numbers refer to `scope-definition-questions.md`.

## Scope Summary

The first version is one release containing everything in the approved intent (SQ1). It is built must-haves first, then nice-to-haves (SQ2), in value-first order with the start screen first, because it must be ready for onboarding a team (SQ4, SQ5, SQ6). Dashboard approvals come last, behind a go/no-go decision that an early, small test brings forward (SQ3, SQ6).

## In Scope

| Capability | Priority | Source |
|---|---|---|
| Start screen: how to open the harness and start a first `/aidlc "<what to build>"` task | Must | `intent-statement.md`, SQ5 |
| Workflow status: current phase, stage and agent, and which gates are passed or waiting | Must | `intent-statement.md`, SQ2 |
| Agents panel: which agents exist and what each does | Must | `intent-statement.md`, SQ2 |
| Doctor button: runs AI-DLC's doctor and shows the result, matching the terminal | Must | `intent-statement.md`, SQ2 |
| Command panel: AI-DLC commands with explanatory text, run from the dashboard, with a confirm step for ones that change the workflow | Must | `intent-statement.md`, SQ2 |
| Dashboard-approval test: a small, early check of whether AI-DLC accepts an approval from the dashboard with its human checks on | Must (decision enabler) | SQ6, `feasibility-assessment.md` |
| Harness status: status of every harness configured in the project | Nice-to-have | `intent-statement.md`, SQ2 |
| Harness setup/switch: set up or switch the project to any harness | Nice-to-have | `intent-statement.md`, SQ2 |
| Question walkthrough: step through a stage's questions one at a time | Nice-to-have (accepted assumption) | `intent-statement.md`, SQ2 |
| Dashboard approvals: approve gates and request changes, with a confirm step, only after a "go" | Nice-to-have, last | `intent-statement.md`, SQ2, SQ3 |

## Out of Scope

| Item | Source |
|---|---|
| Multi-user access, logins, or hosting the dashboard for other machines | `intent-statement.md`, `constraint-register.md` (TC-06) |
| Editing AI-DLC files (stages, agents, memory) from the dashboard | `intent-statement.md`, `constraint-register.md` (TC-03) |
| macOS and Linux support in this release | `constraint-register.md` (TC-02) |
| Paid tools, services or hosting | `constraint-register.md` (OC-01) |
| The dashboard switching AI-DLC's human checks off by itself | `constraint-register.md` (SC-02) |

## Go/No-Go Decision for Dashboard Approvals

- **When:** right after the early dashboard-approval test (SQ6).
- **Go:** AI-DLC accepts a confirmed dashboard approval with its human checks on. Dashboard approvals are built last in this release.
- **No-go:** AI-DLC refuses it. The person then decides explicitly whether to switch the checks off for the project (feasibility risk R1), or keep approvals in chat. The dashboard never switches a check off by itself (SC-02).

## Value Stream

Each step delivers value on its own, in build order:

1. **Onboard:** a newcomer opens the start screen and starts a first `/aidlc` task.
2. **See:** the user sees workflow status and the agents panel on one screen, without a terminal.
3. **Check:** the user runs doctor from the dashboard and gets the same result as the terminal.
4. **Act:** the user runs AI-DLC commands from the command panel, with explanations and confirm steps.
5. **Extend:** harness status, harness setup/switch and the question walkthrough.
6. **Decide (if go):** the user approves gates or requests changes from the dashboard.

```mermaid
flowchart LR
  A[Onboard: start screen] --> B[See: status and agents]
  B --> C[Check: doctor]
  C --> D[Act: command panel]
  D --> E[Extend: harnesses and walkthrough]
  E --> F[Decide: dashboard approvals, if go]
```

## Success Measures (from the intent)

- Full AI-DLC status on one screen without a terminal: covered by Onboard, See and Check.
- A newcomer starts a first `/aidlc` task from the dashboard alone: covered by Onboard.
- Doctor in the dashboard matches `aidlc --doctor`: covered by Check.

## Assumptions & Open Questions

- [assumption] The order among the nice-to-haves other than dashboard approvals (harness status, then harness setup/switch, then question walkthrough) is a proposal; the answers set only that dashboard approvals come last.
- Open question: whether cloud or AWS use is wanted later (carried from `constraint-register.md`).
