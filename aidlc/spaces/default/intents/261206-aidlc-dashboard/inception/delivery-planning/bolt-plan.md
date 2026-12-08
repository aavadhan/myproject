# Bolt Plan: AI-DLC V2 Dashboard

Upstream inputs: `components.md` (the components each unit builds), `requirements.md`, `unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`, `contract-summary.md`, `stories.md`, `team-practices.md`. DPQ numbers refer to `delivery-planning-questions.md`.

A **Bolt** is one build pass over a piece of the work that ends in something that runs. Each Bolt here is one unit of work (DPQ3), built one after another in the project folder (no git, so no parallel copies), by the AI developer agent. There is no walking skeleton (a thin end-to-end slice built first): the team chose not to build one (`team-practices.md`).

Every Bolt's Definition of Done also includes the team's testing posture: tests written first and seen failing (TDD), 80% line coverage for that Bolt's code, Black formatting, all earlier tests still passing, and the dashboard reachable from this computer only.

## Sequence

| Bolt | Unit(s) | Stories | Walking skeleton |
|---|---|---|---|
| B1 | U1 u1-core | US10.1, US10.2, shared parts of US1.1, US1.7, US4.3, US4.4, US5.3, US5.4 | No |
| B2 | U9 u9-approvals, ApprovalTest script only | US6.1 | No |
| B3 | U4 u4-doctor | US4.1-US4.4, US1.3 (doctor side) | No |
| B4 | U7 u7-harnesses | US7.1, US7.2, US1.6 (harness side) | No |
| B5 | U2 u2-start | US1.1-US1.7 | No |
| B6 | U3 u3-status | US2.1-US2.5 | No |
| B7 | U5 u5-agents | US3.1-US3.4 | No |
| B8 | U6 u6-commands | US5.1-US5.4 | No |
| B9 | U8 u8-questions | US8.1, US8.2 | No |
| B10 | U9 u9-approvals, the rest (GateApproval and the Status approval buttons) | US9.1, US9.2 | No |

## B1 U1 u1-core

- **Definition of Done:** the server starts with one command, binds to 127.0.0.1 only and refuses a non-local Host or Origin; the page frame (header with the active folder, tab bar, footer, themes, confirm dialog, result card, loading, empty and error views) loads; CommandRunner runs `aidlc` with an argument list and no shell, with the 120-second limit, duplicate-run block, and refusal of any arguments that set a bypass switch, change Guard Policy or turn a check off (NFR2, accepted finding R-01); ProjectReader reads `.kiro/` and `aidlc/` read-only and holds the active folder; the WebSocket channel (C1) and the registration point (C9) work with a test registration.
- **Confidence hypothesis:** a hand-written WebSocket on Python's standard library holds a connection and reconnects within the C1 timings, and the core can be built and tested with no feature unit present.
- **Expected demo:** start the dashboard, open the page, see the frame, the active folder and an "action not registered" card for each tab not yet built.

## B2 U9 ApprovalTest script (early go/no-go)

- **Definition of Done:** the separate script creates a throwaway test project, attempts one stage approval through CommandRunner with every AI-DLC check on, never switches a check off, and writes go or no-go with AI-DLC's message to `.aidlc-dashboard/approval-test-result.json` (C8).
- **Confidence hypothesis:** answers the main worry (DPQ4): whether AI-DLC accepts an approval sent from the dashboard at all.
- **Expected demo:** run the script and read the result file. If no-go, B10 builds only the chat instruction and no approval buttons.

## B3 U4 u4-doctor

- **Definition of Done:** the Doctor tab runs doctor through CommandRunner and shows grouped Pass, Warning and Problem results whose counts match the terminal, problems first, raw output, a "Running..." state, and the fix steps when AI-DLC can't run; the latest overall result is available to the Start page.
- **Confidence hypothesis:** AI-DLC 2.11.5's doctor output can be read reliably into groups (Contract Design open question C2).
- **Expected demo:** press Run doctor and compare the result with `aidlc doctor` in a terminal.

## B4 U7 u7-harnesses

- **Definition of Done:** the Harnesses tab lists every supported harness as Set up or Not set up with In use and the older-release warning; Set up and Refresh setup ask for confirmation first; the current harness name and how to open it are available to the Start page.
- **Confidence hypothesis:** where AI-DLC records which harnesses are set up can be found and read (Contract Design open question C6).
- **Expected demo:** the Harnesses tab shows Kiro as set up and in use.

## B5 U2 u2-start

- **Definition of Done:** the Start page offers Greenfield and Brownfield with a typed folder path, the folder check, the plan (scope) picker, the live start command, Run AIDLC and Copy disabled after a doctor Problem, Run AIDLC opening only `kiro` on the checked folder, the setup command shown for the person to run, and the active-folder switch with `project.switched` reaching every registered unit (C9, C10, accepted findings R-08 and R-09). The working prototype in `dashboard/` is the starting point; its HTTP routes move onto C1 actions.
- **Confidence hypothesis:** a newcomer can go from the dashboard to a running `/aidlc` chat in Kiro without typing any command except the setup one.
- **Expected demo:** start a Greenfield project in a new folder and see Kiro open on it with the start command ready to paste.

## B6 U3 u3-status

- **Definition of Done:** the Status tab shows the work, plan, phase, stage, lead agent, every stage with its state, "N of M stages done", "Waiting for you" with Copy reply, "Nothing started yet", pushed updates and Refresh, the tab badge and browser title; it drops its last good snapshot on a folder switch.
- **Confidence hypothesis:** status pushed from the workflow's files keeps up with the workflow during a live demo.
- **Expected demo:** answer a gate in Kiro chat and see the Status tab change without a reload.

## B7 U5 u5-agents

- **Definition of Done:** the Agents tab shows a card for every agent with "Review only" and "Working now" marks, filtering, and "Could not read" cards.
- **Confidence hypothesis:** agent files and the current lead agent give a correct "who is working now" view.
- **Expected demo:** the Agents tab marks the lead of the current stage as working.

## B8 U6 u6-commands

- **Definition of Done:** the Commands tab runs and copies the fixed command list, asks for confirmation before workflow-changing commands, and runs typed `aidlc` commands with the safety messages, exit status in words and time-out message.
- **Confidence hypothesis:** the safety rules in CommandRunner hold for anything a person can type.
- **Expected demo:** run `aidlc status` from the tab; type a command with `&` and see it refused.

## B9 U8 u8-questions

- **Definition of Done:** the Questions tab walks through the current stage's unanswered questions one at a time and builds a copyable reply; it never saves answers itself.
- **Confidence hypothesis:** questions files can be read into a walkthrough that matches what the chat asks.
- **Expected demo:** open a stage with questions and copy the built reply into Kiro chat.

## B10 U9 u9-approvals, the rest

- **Definition of Done:** after a "go" from B2 for the installed AI-DLC version, the Status tab shows Approve and Request changes with confirmation, sends them through CommandRunner, and shows AI-DLC's refusal with a chat fallback; after a "no-go" or no result, it shows only the chat instruction.
- **Confidence hypothesis:** an approval sent from the dashboard is recorded by AI-DLC exactly like one typed in chat.
- **Expected demo:** approve a waiting stage from the Status tab and see the workflow move on.

## Dependency Check

The order respects every edge in `unit-of-work-dependency.md`: U1 before all; U4 and U7 before U2; U3 before U5, U8 and U9. The one deviation is B2: part of U9 is planned before U3, because the approval test needs only U1's command runner. Construction builds by the unit dependencies, not by this file, so the early test happens only if, when Construction reaches U9's work, the test script is built ahead of the rest; see `risk-and-sequencing-rationale.md`.

## Construction Settings

Already recorded for this workflow and kept as they are: checkpoints enabled, unit-major iteration (each unit's design stages and code finish before the next unit), serial execution.
