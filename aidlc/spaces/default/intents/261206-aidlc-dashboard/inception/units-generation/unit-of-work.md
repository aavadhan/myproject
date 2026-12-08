# Units of Work: AI-DLC V2 Dashboard

Upstream inputs: `components.md` and `decisions.md` (Domain Design), `requirements.md`, `stories.md`, `mockups.md`, `interaction-spec.md`. UQ numbers refer to `units-generation-questions.md`.

Strategy (UQ1): vertical slices. One core unit, then one unit per area that builds both its server part and its tab. Deployment model: all units ship together as one program started with one command (NFR5); every unit is **embedded** in that program. Units are built one at a time in the project folder (UQ2, no git). No walking skeleton (`team-practices.md`).

## Unit Table

| Unit ID | Directory | Kind | Complexity | Components | Deployment |
|---|---|---|---|---|---|
| U1 | u1-core | service | L | CommandRunner, ProjectReader, LocalServer, DashboardPage (frame) | embedded in the one program |
| U2 | u2-start | ui | M | ProjectLauncher, DashboardPage (Start page: Greenfield and Brownfield cards, StartCommand) | embedded |
| U3 | u3-status | ui | M | WorkflowStatus, DashboardPage (Status tab) | embedded |
| U4 | u4-doctor | ui | S | DoctorCheck, DashboardPage (Doctor tab) | embedded |
| U5 | u5-agents | ui | S | AgentCatalog, DashboardPage (Agents tab) | embedded |
| U6 | u6-commands | ui | M | CommandPanel, DashboardPage (Commands tab) | embedded |
| U7 | u7-harnesses | ui | M | HarnessManager, DashboardPage (Harnesses tab) | embedded |
| U8 | u8-questions | ui | M | QuestionWalkthrough, DashboardPage (Questions tab) | embedded |
| U9 | u9-approvals | ui | L | ApprovalTest, GateApproval, DashboardPage (Status approval buttons) | embedded; ApprovalTest is a separate script in the same project |

## U1 u1-core

- **Description:** the shared core and the page frame every tab sits in.
- **Responsibilities:**
  - CommandRunner: run `aidlc` with an argument list and no shell; first-word and blocked-character checks; 120-second limit; one run per command key; "AI-DLC could not run on this computer" when missing or blocked; never set AI-DLC bypass switches, Guard Policy or check settings (FR5.3, FR5.5, FR5.6, FR4.3, FR4.4, NFR2, NFR8).
  - ProjectReader: hold the active project folder (starts on the folder the dashboard was started in; switches only when ProjectLauncher reports a successful Run AIDLC), read `.kiro/` and `aidlc/` read-only, stay inside the active project folder, report unreadable files by name (NFR3, FR3.5, FR1.14).
  - Header shows the active project folder, so every tab follows a switch (FR1.14).
  - LocalServer: bind to the loopback address only; reject non-local Host or Origin; start with one command and print the address; route requests; push channel to the page (NFR1, NFR5, FR1.1).
  - Page frame: header (project path, AI-DLC version), tab bar in the fixed order with the waiting badge slot, footer (last update, Refresh, "Runs on this computer only"), skip link, light and dark themes, colour tokens, confirm dialog, result card with "Show raw output", distinct loading, empty and error views (FR11.1, FR11.2, NFR9, NFR10, NFR11).
  - Platform check at start-up: Python version message (NFR4).
- **Implementation notes:** Python standard library only for the server; plain HTML, CSS and JavaScript for the page (NFR5). The confirm dialog and result card are shared building blocks the feature units reuse.

## U2 u2-start

- **Description:** the Start page for new and existing projects, and the Run AIDLC action.
- **Responsibilities:**
  - Start page: a Greenfield card (new or empty folder) and a Brownfield card (folder with code), each with a folder path field that is typed or pasted only (no Browse), the "What do you want to build?" field and a live `/aidlc "<text>"` preview with quote escaping, line breaks turned to spaces and a 500-character cut (FR1.4, FR1.7).
  - Harness name and how to open it (from U7); Run doctor's overall result (from U4); Run AIDLC and Copy command disabled when the text is blank or the last doctor run reported a Problem; the warnings note; "Go to status" link (FR1.1-FR1.3, FR1.5).
  - ProjectLauncher folder check: exists, empty or has files, is a file not a folder, AI-DLC set up or not; Greenfield refuses a folder with files, Brownfield refuses an empty or missing one (FR1.8-FR1.11).
  - Run AIDLC: create a missing Greenfield folder (Problem card and no Kiro if it can't), start only `kiro` with the checked folder as its only argument, copy the start command, show the setup command `aidlc config --harness kiro` for the person to run when AI-DLC isn't set up, and report the steps taken (FR1.6, FR1.12, FR1.13, NFR14).
  - After a successful Run AIDLC, ask ProjectReader (U1) to switch the active folder so every tab follows it (FR1.14).
- **Implementation notes:** ProjectLauncher is the only part that starts a program other than `aidlc` and the only part that writes (creating the Greenfield folder), kept apart from CommandRunner (ADR-007 to ADR-009). The dashboard never runs the setup command itself. A working prototype of this page already exists in `dashboard/`; Functional Design decides how much of it is kept.

## U3 u3-status

- **Description:** workflow status and the Status tab.
- **Responsibilities:** WorkflowStatus snapshot (work, plan, phase, stage, lead agent, stage list with Done, Waiting, In progress, Next, Skipped), progress counting approved stages, "Waiting for you" with Copy reply, "Nothing started yet", change detection and push, keep last good snapshot on failure, the Status tab, the tab badge and browser title count (FR2.1-FR2.6).
- **Implementation notes:** push mechanism decided in Contract Design (ADR-003).

## U4 u4-doctor

- **Description:** AI-DLC's doctor check and the Doctor tab.
- **Responsibilities:** run doctor through CommandRunner, turn output into groups with Pass, Warning or Problem and counts matching the terminal, summary line, problems first, raw output, "Running..." state; expose the overall result for the Start tab (FR4.1-FR4.5, FR1.3).

## U5 u5-agents

- **Description:** the Agents tab.
- **Responsibilities:** agent cards from `.kiro/agents/` with display name and description, "Review only" marks, "Working now" mark from the Status snapshot's lead agent, filter and "No agent matches", "Could not read" cards, "AI-DLC agents not found" (FR3.1-FR3.6).

## U6 u6-commands

- **Description:** the Commands tab.
- **Responsibilities:** fixed command list with groups, explanations and read-only marks (ADR-005); Run and Copy; confirm dialog for workflow-changing commands; typed-command box with the "Only aidlc commands" and blocked-character messages; result cards with exit status in words, Copy output, time-out message (FR5.1-FR5.6).

## U7 u7-harnesses

- **Description:** the Harnesses tab.
- **Responsibilities:** list supported harnesses as Set up or Not set up with In use, older-release Warning with Refresh setup, Set up... and Refresh setup... with confirm dialogs, result cards; expose the current harness name and opening instructions for the Start tab (FR7.1, FR7.2, FR8.1, FR8.2, FR1.2).

## U8 u8-questions

- **Description:** the Questions tab.
- **Responsibilities:** read the current stage's questions file, show unanswered questions one at a time with options and Other, Previous and Next, "No questions waiting", the end-screen summary and copyable reply; never save answers itself (FR9.1-FR9.3).

## U9 u9-approvals

- **Description:** the approval test and dashboard approvals.
- **Responsibilities:** the separate ApprovalTest script (disposable test project, approval attempt with all checks on, go or no-go recorded with AI-DLC's message, never switch a check off) and GateApproval (read the latest result, show Approve and Request changes on the Status tab only after "go", confirm dialogs, send through CommandRunner, refusal card with chat fallback) (FR6.1-FR6.4, FR10.1-FR10.3, NFR2).
- **Implementation notes:** if the test reports "no-go", GateApproval stays switched off and the Status tab keeps the chat instruction.

## Assumptions & Open Questions

- [assumption] The kind `ui` is used for the feature units because each mainly builds a tab; their small server parts (including ProjectLauncher in U2) are covered by their Functional Design.
- The Explorer page prototype (`dashboard/static/explorer.html`) is not part of any unit, as the person chose; it stays a prototype outside the plan for now.
