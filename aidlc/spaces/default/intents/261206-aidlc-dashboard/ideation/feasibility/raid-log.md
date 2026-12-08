# RAID Log: AI-DLC V2 Dashboard

Upstream input: `intent-statement.md` (Intent Capture & Framing). FQ numbers refer to `feasibility-questions.md`.

## Risks

| ID | Risk | Likelihood | Impact | Mitigation | Source |
|---|---|---|---|---|---|
| R1 | Approving gates from the dashboard requires switching off AI-DLC's human checks. Approvals could then be made without a real person's reply, for every approval in that project. | High | High | Prove early whether AI-DLC accepts a dashboard approval with the checks on. If not, the person decides explicitly whether to switch them off; the dashboard never does it by itself. Keep approvals in chat as the fallback. | FQ4, `intent-statement.md` |
| R2 | The machine blocks `aidlc.exe` from running when another program starts it (sandbox or security software). | Medium | High | Doctor and command buttons show a clear error with the fix steps. Observed in this session: "Access is denied" inside Kiro's sandbox until the sandbox was switched off. | Observed in this session |
| R3 | The first version is too broad for an MVP: every harness, every command, approvals, and a question walkthrough. | High | Medium | Set a cut line and priority order in scope definition (raised in the intent review as R-02). | `intent-statement.md` |
| R4 | A local program that runs commands could be reached from another machine if set up carelessly. | Low | High | Accept requests from the same machine only (TC-06). | `intent-statement.md` |
| R5 | AI-DLC's command output or file layout changes in a later release and the dashboard misreads it. | Medium | Medium | Prefer AI-DLC's `--json` output where offered; show the AI-DLC version on the dashboard. | FQ3 |

## Assumptions

| ID | Assumption | Source |
|---|---|---|
| A1 | The read-only `--json` forms of `aidlc doctor` and `status` return enough detail for the dashboard. | FQ3 |
| A2 | The configured harnesses can be found in the project's files. | FQ3 |
| A3 | The interactive question walkthrough screen is wanted (accepted assumption in `intent-statement.md`). | `intent-statement.md` |

## Issues

| ID | Issue | Status | Source |
|---|---|---|---|
| I1 | Cloud or AWS use is not yet defined. | Open | FQ8 |

## Dependencies

| ID | Dependency | Source |
|---|---|---|
| D1 | The AI-DLC command (`aidlc`, version 2.11.5 on this machine) is installed and allowed to run. | Observed in this session |
| D2 | A browser on the user's Windows machine. | FQ1, FQ2 |
| D3 | The project's AI-DLC files (`.kiro/`, `aidlc/`) are present and readable. | FQ3 |

## Assumptions & Open Questions

- Open question: whether cloud or AWS use is wanted later (I1, FQ8).
