# Intent Backlog: AI-DLC V2 Dashboard

Upstream inputs: `intent-statement.md`, `feasibility-assessment.md`, `constraint-register.md`. Prioritized with MoSCoW. Order is value first, with the start screen first and the dashboard-approval test early (SQ4, SQ5, SQ6 in `scope-definition-questions.md`). These are proto-units; Units Generation decides the final units.

| Order | ID | Proto-unit | MoSCoW | Depends on | Value | Key risk or constraint |
|---|---|---|---|---|---|---|
| 1 | PU-01 | Start screen: open the harness and start a first `/aidlc` task | Must | none | Newcomers can get started; needed for onboarding a team (SQ5) | Text must match how AI-DLC is really started on Kiro |
| 2 | PU-02 | Dashboard-approval test: does AI-DLC accept a confirmed dashboard approval with its checks on? | Must (decision enabler) | none | Brings the go/no-go decision forward (SQ6) | Feasibility R1; must not switch any check off (SC-02) |
| 3 | PU-03 | Workflow status: phase, stage, current agent, gates passed or waiting | Must | none | Status on one screen without a terminal | Reads AI-DLC output and files read-only (TC-03); format changes (R5) |
| 4 | PU-04 | Agents panel: which agents exist and what each does | Must | none | Users understand who does what | Reads project files read-only (TC-03) |
| 5 | PU-05 | Doctor button | Must | Ability to run `aidlc` (D1) | Health check matches the terminal (TC-04) | `aidlc.exe` may be blocked (R2) |
| 6 | PU-06 | Command panel: commands with explanations, run from the dashboard, confirm step for workflow-changing ones | Must | Ability to run `aidlc` (D1) | Fewer mistyped commands | Same-machine requests only (TC-06, R4); blocked runs (R2) |
| 7 | PU-07 | Harness status: every configured harness | Should (nice-to-have) | PU-03 | See which harnesses are set up | Where AI-DLC records harnesses is still to be confirmed (A2) |
| 8 | PU-08 | Harness setup/switch | Should (nice-to-have) | PU-06, PU-07 | Set up a harness without the terminal | Changes project files; needs a confirm step |
| 9 | PU-09 | Question walkthrough | Should (nice-to-have) | PU-03 | Guided answering of stage questions | Accepted assumption; writing answers may hit the same checks as approvals (R1) |
| 10 | PU-10 | Dashboard approvals with a confirm step | Should (nice-to-have), only if PU-02 says go | PU-02, PU-03, PU-06 | Approve or request changes without switching to chat | Feasibility R1; confirm step required (SC-01) |

## Dependency Notes

- PU-05, PU-06 and PU-08 need the dashboard to be allowed to run `aidlc.exe` (dependency D1 in the feasibility RAID log).
- PU-10 is built only after a "go" from PU-02; on "no-go" the person decides whether to switch the checks off or keep approvals in chat.

## Assumptions & Open Questions

- [assumption] The order PU-07, PU-08, PU-09 among the nice-to-haves is a proposal; the answers fix only that PU-10 is last.
- [assumption] PU-07 depends on PU-03 and PU-08 on PU-06 and PU-07; these dependencies are inferred and to be confirmed in Units Generation.
