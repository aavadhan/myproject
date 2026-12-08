# Constraint Register: AI-DLC V2 Dashboard

Upstream input: `intent-statement.md` (Intent Capture & Framing). FQ numbers refer to `feasibility-questions.md`.

## Technical Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| TC-01 | Runs as a local web page in a browser on the user's own machine | FQ1 | No hosting; the dashboard only ever serves the person on that machine. |
| TC-02 | Windows only for the first version | FQ2 | Commands and paths follow Windows and PowerShell conventions; macOS and Linux come later. |
| TC-03 | Reads AI-DLC's command output where available, and the project's `.kiro/` and `aidlc/` files otherwise, read-only | FQ3 | The dashboard must not edit AI-DLC files directly (also an intent exclusion). |
| TC-04 | Doctor results must match `aidlc --doctor` run in the terminal | `intent-statement.md` (success measures) | The dashboard should run AI-DLC's own doctor, not re-implement its checks. |
| TC-05 | Must be able to run AI-DLC commands on the user's behalf | `intent-statement.md` (boundary) | Needs a local program allowed to start `aidlc.exe`; blocked by sandboxes or security software (R2 in `raid-log.md`). |
| TC-06 | Must not be reachable from other machines | `intent-statement.md` (no network hosting or logins) | Anything that runs commands must accept requests from the same machine only. |
| TC-07 | Python preferred; open to the best fit for AI-DLC | FQ5 | Technology choice deferred to a later stage. |

## Organizational Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| OC-01 | Free tools and services only | FQ6 | No paid libraries, services or hosting. |
| OC-02 | No fixed delivery date | FQ6 | Scope can be cut by priority rather than by deadline. |
| OC-03 | Team lead or manager decides priority; informal progress updates | `stakeholder-map.md` | Scope trade-offs go to the team lead or manager. |

## Regulatory Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| RC-01 | No compliance, security or organizational blockers known | FQ7 | None identified. Revisit if the dashboard is later shared beyond one machine. |

## Safety Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| SC-01 | Gate approvals and change requests from the dashboard need a confirm step | `intent-statement.md` | Every approval or change request is confirmed before it runs. |
| SC-02 | Dashboard approvals may only work with AI-DLC's human checks switched off | FQ4 | Switching a check off is the person's own decision, made explicitly; the dashboard must not switch one off by itself (R1 in `raid-log.md`). |

## Assumptions & Open Questions

- Open question: whether cloud or AWS use is wanted later (FQ8 not yet defined).
