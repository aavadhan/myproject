# Feasibility Assessment: AI-DLC V2 Dashboard

Upstream input: `intent-statement.md` from Intent Capture & Framing (`ideation/intent-capture/`). Answers referenced as FQ1-FQ8 come from `feasibility-questions.md`.

## Overall Verdict

**Feasible, with one high-risk condition.** Most of the intent can be built as a local, Windows-first browser dashboard using free tools. The exception is approving AI-DLC gates from the dashboard: the user's chosen route (FQ4) depends on switching off AI-DLC's human checks, which weakens a safety control. That item should be proven or dropped early, before the rest of the work depends on it.

| Capability (from `intent-statement.md`) | Feasibility | Notes |
|---|---|---|
| Show which agents exist and what each does | High | The agents are listed as files in the project's `.kiro/agents/` folder (FQ3). |
| Show which agent is on the current stage, and where the work is (phase, stage, gates) | High | AI-DLC offers a status command and keeps workflow state in the project's `aidlc/` folder (FQ3). |
| Doctor button matching `aidlc --doctor` in the terminal | High, with a condition | `aidlc --doctor` exists and AI-DLC documents read-only `--json` forms for doctor and status. The condition: the dashboard's machine must allow `aidlc.exe` to run (see R2 in `raid-log.md`). |
| Show status of every configured harness | Medium | AI-DLC records the configured harnesses in the project, but the exact place is still to be confirmed in a later stage. |
| Set up or switch the project to any harness | Medium | AI-DLC has a command to refresh a harness's setup. It changes project files, so the dashboard needs a confirm step and clear output. |
| Start screen for a first `/aidlc "<what to build>"` task | High | Mostly guidance text plus links; the task itself still starts in the harness's chat. |
| Run any AI-DLC command, with explanatory text | Medium | Needs a small local program that runs commands on the user's behalf. Commands that change the workflow need a confirm step, per the intent. |
| Approve gates and request changes from the dashboard | **Low, high risk** | AI-DLC refuses an approval unless it sees a real person reply in the chat. Making the dashboard approve means switching those checks off (FQ4). See R1. |
| Interactive walkthrough of each stage's questions (accepted assumption in `intent-statement.md`) | Medium | Questions live in Markdown files with `[Answer]:` tags, so they can be read and shown. Writing answers back runs into the same human-check concern as approvals. |

## Technical Viability

- **Platform:** a local web page in a browser on the user's own Windows machine (FQ1, FQ2). No network hosting or logins (`intent-statement.md`).
- **Data:** both AI-DLC's command output and its project files, read-only, where the command doesn't offer the data (FQ3). Reading the command output keeps the dashboard consistent with the terminal, which is one of the intent's success measures.
- **Skills:** Python preferred, open to what fits AI-DLC best (FQ5). The technology choice is made in a later stage.
- **Cost:** free tools and services only, no fixed date (FQ6).
- **Cloud:** not yet defined (FQ8); nothing found so far needs an AWS account.

## Risk Analysis (summary)

The full register is in `raid-log.md`. The two risks that shape the plan:

1. **R1 (High):** switching off AI-DLC's human checks so the dashboard can approve gates. This removes the protection that an approval really came from a person, for every approval in that project, not just dashboard ones.
2. **R2 (High):** the machine may block `aidlc.exe` from running when started by another program. This happened in this session: the command was refused ("Access is denied") inside Kiro's sandbox until the sandbox was switched off.

## Recommendation

- Proceed, keeping the first version local and Windows-only.
- In scope definition, treat dashboard approvals (and question answering from the dashboard) as a separate, last item behind a go/no-go check, so the rest of the dashboard is not blocked by R1.
- Settle a cut line for the MVP in scope definition (the intent review raised this as R-02).

## Assumptions & Open Questions

- [assumption] The read-only `--json` forms of `aidlc doctor` and `status` return enough detail for the dashboard; not yet checked against real output.
- [assumption] Where AI-DLC records the project's configured harnesses can be found in the project files; to be confirmed in a later stage.
- Open question: whether cloud or AWS use is wanted at all, even later (FQ8 is not yet defined).
