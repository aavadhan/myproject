# Requirements: AI-DLC V2 Dashboard

Upstream inputs: `intent-statement.md` (Intent Capture), `scope-document.md` and `intent-backlog.md` (Scope Definition), `feasibility-assessment.md` and `constraint-register.md` (Feasibility), `wireframes.md` and `user-flow.md` (Rough Mockups), `team-practices.md` (Practices Discovery). RQ numbers refer to `requirements-analysis-questions.md`. PU numbers are the proto-units in `intent-backlog.md`.

## Intent Analysis

- **Goal:** let experienced developers and newcomers see and drive AI-DLC from one local browser page instead of a terminal: what the agents are, where the work is, whether the install is healthy, which commands to run, and how to start a first task (`intent-statement.md`).
- **Type:** new product, greenfield. **Scope:** one local application with several screens. **Complexity:** standard, with one high-risk item (dashboard approvals, feasibility risk R1).
- **Success (from the intent, made testable):**
  - A user sees the work's phase, stage, current agent and waiting gates on the Status tab without opening a terminal (FR2).
  - A newcomer starts a first `/aidlc` task from the Start page, for a new (Greenfield) or existing (Brownfield) folder, without help; no time target (RQ4, FR1).
  - The doctor result in the dashboard has the same problem and warning counts as `aidlc --doctor` run in a terminal in the same folder at the same time (FR4.1).

## Functional Requirements

### FR1 Start page (PU-01, must-have; revised on the person's request, RQ7-RQ10)

The Start page replaces the earlier Start tab. It offers two options, **Greenfield** and **Brownfield**, each with its own folder box, "what to build" box and **Run AIDLC** button.

- **FR1.1** The Start page is the first tab shown when the dashboard opens, and has a "Go to status" link that opens the Status tab.
- **FR1.2** The page explains how to continue in Kiro IDE after Run AIDLC: pick the `aidlc` agent in the chat panel, paste the start command and press Enter.
- **FR1.3** The page has a Run doctor button that runs FR4's check and shows its overall result as a Pass, Warning or Problem card.
- **FR1.4** Each option has a text field ("What do you want to build?" for Greenfield, "What do you want to change or add?" for Brownfield) and shows the command `/aidlc "<text>"` built from it, with a Copy command button.
  - Given the field is empty or only spaces, When the command is built, Then it is the bare `/aidlc`.
  - Given the text contains a double quote or a backslash, When the command is built, Then each is escaped so the copied command is a single valid `/aidlc "..."` request.
  - Given the text contains line breaks or runs of spaces, When the command is built, Then they become single spaces.
  - Given the text is longer than 500 characters, When the command is built, Then it is cut to 500 characters.
- **FR1.5** Given the last doctor run reported a Problem, When the user looks at either option, Then Run AIDLC and Copy command are disabled and a note names the problem and links to the Doctor tab; Given it reported only Warnings, Then both stay enabled and a note lists the warnings (RQ6).
- **FR1.6** After Run AIDLC, the result lists the steps taken and tells the user to answer and approve each stage in the Kiro chat.
- **FR1.7** Each option has a box to type or paste a full folder path (RQ7). Run AIDLC stays disabled until the path is checked.
  - Given an empty path, Then the note says no folder is chosen.
  - Given a path that is not a full path, Then the note asks for a full path such as `C:\Projects\my-app`.
  - Given a path containing `"`, `&`, `|`, `<`, `>`, `^`, `%`, `!` or a backtick, Then nothing is opened and the note names the character that can't be used.
  - Given a path that is a file, Then the note says it is a file, not a folder.
- **FR1.8** Greenfield accepts a folder that doesn't exist yet or is empty (RQ8). Files and folders named `.git`, `.kiro`, `aidlc`, `desktop.ini` and `.DS_Store` don't count as project code. Given a Greenfield folder that already has code, Then Run AIDLC stays disabled and the note suggests Brownfield.
- **FR1.9** Given a Greenfield folder that doesn't exist, When the user presses Run AIDLC, Then the dashboard creates it; Given it can't be created, Then a Problem card says why and nothing else happens.
- **FR1.10** Brownfield accepts only an existing folder that has project code (RQ8). Given a missing or empty folder, Then Run AIDLC stays disabled and the note suggests Greenfield.
- **FR1.11** For both options the dashboard checks whether AI-DLC is set up in the folder (both `.kiro` and `aidlc` folders present) and shows "AI-DLC is already set up here" or "AI-DLC isn't set up here yet".
- **FR1.12** When the user presses Run AIDLC, the dashboard opens Kiro IDE on the chosen folder and shows the built start command with Copy command (RQ9). Given Kiro IDE is not installed or can't be started, Then a Problem card says so with the fix, and the start command is still shown to copy.
- **FR1.13** Given AI-DLC isn't set up in the folder, When Run AIDLC finishes, Then the result shows AI-DLC's setup command (`aidlc config --harness kiro`) with Copy, and says to run it once in a terminal in that folder before pasting the start command. The dashboard does not run AI-DLC's setup itself: AI-DLC's protection does not allow it.
- **FR1.14** After a successful Run AIDLC, every tab (Status, Agents, Doctor, Commands, Harnesses, Questions) switches to the chosen folder, and the header shows that folder (RQ10).

### FR2 Workflow status (PU-03, must-have)

- **FR2.1** Shows the active piece of work's name, plan (for example `mvp`) and progress as "N of M stages done", where N counts approved stages and M is the number of stages in the plan.
- **FR2.2** Shows the current phase, current stage and the agent leading it.
- **FR2.3** Lists every stage in the plan in order, each marked with a word and an icon: Done, Waiting (for approval), In progress, Next, or Skipped.
- **FR2.4** When a stage is waiting for approval, a "Waiting for you" section names the stage and its output files. Until FR10 is built and enabled, it tells the user to answer in the harness chat and offers a Copy reply button.
- **FR2.5** Given the project has no AI-DLC work yet, When the Status tab opens, Then it shows "Nothing started yet" with a link to the Start tab.
- **FR2.6** While the page is open and visible, status refreshes automatically every 5 seconds; a Refresh button refreshes at once; the footer shows the time of the last successful refresh. Given a refresh fails, Then the previous data stays visible, marked with the time it was last updated and the reason the refresh failed (RQ2).

### FR3 Agents panel (PU-04, must-have)

- **FR3.1** Shows one card per agent defined in the project's `.kiro/agents/` folder, with its display name and description.
- **FR3.2** Marks the agent leading the current stage as "Working now".
- **FR3.3** Marks review-only agents (the product lead and architecture reviewer) as "Review only".
- **FR3.4** A filter field narrows the cards by name or description; Given no card matches, Then it shows "No agent matches '<text>'".
- **FR3.5** Given one agent file cannot be read, Then its card shows "Could not read" with the file name, and the other cards still show.
- **FR3.6** Given no agent files are found, Then a Problem card says "AI-DLC agents not found in this project".

### FR4 Doctor (PU-05, must-have)

- **FR4.1** The Run doctor button runs AI-DLC's own doctor check (`aidlc doctor`, using its `--json` form where available) in the project folder, and shows one card per group (for example Machine, Project, Framework integrity) marked Pass, Warning or Problem with its count, plus the overall summary line. The counts match the terminal output of the same check.
- **FR4.2** A "Show raw output" toggle shows the check's text output exactly as AI-DLC printed it.
- **FR4.3** Given `aidlc` cannot be found or cannot run (for example "Access is denied"), Then a Problem card says "AI-DLC could not run on this computer" and lists fix steps: check it is installed and on PATH, allow it in the sandbox or security software, and reopen the tool.
- **FR4.4** While the check runs, the button shows "Running..." and is disabled; a second click never starts a second run.
- **FR4.5** Problems and warnings are listed first and expanded; passing groups are collapsed.

### FR5 Command panel (PU-06, must-have)

- **FR5.1** Lists a fixed set of AI-DLC commands grouped as "Check and status (read-only)" and "Changes the workflow", each with a one-line explanation, a Run button and a Copy button. The read-only group includes at least `aidlc doctor`, `aidlc status` and `aidlc version`.
- **FR5.2** Read-only commands run when Run is pressed. Commands in "Changes the workflow" open a confirm dialog naming the command and its effect, and run only after "Yes, run it".
- **FR5.3** A text box accepts a typed command (RQ3).
  - Given the typed text starts with `aidlc` followed by a space or ends there, When the user presses Run, Then it is treated like a workflow-changing command (confirm first) unless it exactly matches a read-only command in the list.
  - Given the typed text does not start with `aidlc`, When the user presses Run, Then nothing runs and the message "Only aidlc commands can be run here" appears, keeping the typed text.
  - Given the typed text contains shell operators (`&`, `|`, `;`, `>`, `<`, a backtick or `$(`), Then nothing runs and the message names the character that is not allowed.
  - The command is run with its arguments passed directly to `aidlc`, never through a shell.
- **FR5.4** The result shows as a card with the exit status in words ("Finished", "Failed with code N"), the output, and a "Show raw output" toggle and Copy output button. Long output scrolls inside the card.
- **FR5.5** A command that runs longer than 120 seconds is stopped, and the card says it timed out.
- **FR5.6** While a command runs, its Run button is disabled; a double click never runs it twice. Other read-only commands stay usable.

### FR6 Dashboard-approval test (PU-02, must-have decision enabler)

- **FR6.1** A documented, repeatable test checks whether AI-DLC accepts a gate approval sent from the dashboard (after its confirm step) with all of AI-DLC's human checks on.
- **FR6.2** The test runs only against a disposable test project created for it, never against real work.
- **FR6.3** The result is recorded as "go" (AI-DLC accepted it) or "no-go" (AI-DLC refused it), with the refusal message.
- **FR6.4** The test never switches any AI-DLC check off.

### FR7 Harness status (PU-07, nice-to-have)

- **FR7.1** The Harnesses tab lists the harnesses AI-DLC supports, each marked "Set up" or "Not set up" for this project, with the configured one marked "In use".
- **FR7.2** For a harness set up on an older AI-DLC release than the one installed, it shows a Warning and a "Refresh setup" action.

### FR8 Harness setup/switch (PU-08, nice-to-have)

- **FR8.1** A "Not set up" harness has a "Set up..." action and a "Set up" harness has a "Refresh setup" action; each opens a confirm dialog naming the harness and that project files will change, then runs AI-DLC's own harness setup command.
- **FR8.2** The result shows as a card (FR5.4); Given it fails, Then the card shows AI-DLC's message and the raw output.

### FR9 Question walkthrough (PU-09, nice-to-have; from an accepted assumption in `intent-statement.md`)

- **FR9.1** The Questions tab shows the current stage's unanswered questions one at a time, with their options and an "Other" field, and Previous and Next buttons.
- **FR9.2** Given no questions are waiting, Then it shows "No questions waiting".
- **FR9.3** At the end it shows a summary of the chosen answers. Until FR6 reports "go", it does not save answers: it builds a reply (for example "Q1: 2, Q2: 1") with a Copy reply button to paste into the harness chat.

### FR10 Dashboard approvals (PU-10, nice-to-have, only after FR6 "go")

- **FR10.1** Built only if FR6 reports "go". Given it is built, Then the "Waiting for you" section (FR2.4) shows Approve and Request changes buttons.
- **FR10.2** Each opens a confirm dialog naming the stage and what happens next (for example "This moves the work to Practices Discovery"); Request changes also asks what should change. Nothing is sent until the user confirms.
- **FR10.3** Given AI-DLC refuses the approval, Then a Problem card explains that the approval must be given in the chat, and offers Copy reply.

### FR11 Shared frame (all screens)

- **FR11.1** Every screen has a header (project folder path and installed AI-DLC version), tabs in this order: Start, Status, Agents, Doctor, Commands, Harnesses, Questions; and a footer with the last refresh time, a Refresh button and the note "Runs on this computer only".
- **FR11.2** Each tab shows distinct loading, empty and error views, as drawn in `wireframes.md`.

## Non-Functional Requirements

- **NFR1 Local only (security):** the dashboard's server accepts connections only on the local loopback address (`127.0.0.1`), and rejects any request whose Host or Origin header is not that local address, so no other machine or web page can reach or drive it. (Mandated rule in `project.md`; `constraint-register.md` TC-06.)
- **NFR2 No check switched off by the dashboard (safety):** the dashboard never sets an AI-DLC bypass switch, never changes the Guard Policy, and never turns a check off, on its own or as a side effect. (`constraint-register.md` SC-02.)
- **NFR3 Read-only on AI-DLC files:** the dashboard reads `.kiro/` and `aidlc/` files but never writes them; every change goes through an `aidlc` command. (`intent-statement.md`, `constraint-register.md` TC-03.)
- **NFR4 Platform:** runs on Windows 10 and 11 with Python 3.10 or later, and current Microsoft Edge and Google Chrome. Given an older Python, Then it stops at start-up with a message naming the version required.
- **NFR5 Start and dependencies:** starts with one command from the project folder and prints the local address to open; uses only Python's standard library at run time and a plain HTML, CSS and JavaScript page; no packaging, no paid or third-party run-time dependencies (RQ5, `team-practices.md` Deployment).
- **NFR6 Responsiveness:** the page shows its first view within 2 seconds of opening on the user's machine; a status refresh completes within 1 second when AI-DLC answers within 1 second; the dashboard adds no more than 1 second to any command's own run time.
- **NFR7 Robustness:** every `aidlc` run has a time limit (FR5.5); missing, blocked, slow or malformed AI-DLC output shows an error card and never stops the dashboard; one failing area never blanks the others.
- **NFR8 Safe display:** all command output and file text is shown as plain text, never interpreted as HTML or script.
- **NFR9 Accessibility:** meets WCAG 2.1 AA: every function works by keyboard, tabs follow the tab pattern, dialogs trap and return focus, results are announced to screen readers, contrast meets AA, and status is never shown by colour alone (`wireframes.md`).
- **NFR10 Themes:** light and dark themes follow the computer's setting.
- **NFR11 Screen size:** laid out for a desktop or laptop browser window at 1280 pixels wide or more; narrower windows stay usable by scrolling, without a dedicated narrow layout.
- **NFR12 Testing:** built test-first (each test written and run failing before the code it checks), with at least 80% line coverage, run locally (`team-practices.md` Testing Posture).
- **NFR13 Code style:** Python code formatted with Black; no linter (`team-practices.md` Code Style).
- **NFR14 Fixed launch action (security):** besides `aidlc` commands, the dashboard may start exactly one other program: Kiro IDE (`kiro`), with the checked folder path as its only argument, started without a shell, and only from Run AIDLC (FR1.12). Nothing typed in the command panel can start it or any other program (RQ9).

## Constraints

- Windows only; local machine only; free tools only; no fixed date (`constraint-register.md`).
- The project folder is not a git repository, so there is no undo and no branch-based build work until git is added (`team-practices.md` Way of Working).
- Dashboard approvals depend on FR6's result (`scope-document.md` go/no-go).

## Assumptions

- The dashboard first shows the folder it is started in; after Run AIDLC it shows the chosen folder (RQ1 as changed by RQ10).
- Kiro IDE can be opened on a folder with the `kiro` command, which was found on this machine's PATH (`kiro.cmd`).
- The new Start page is built first; Delivery Planning records the order.
- AI-DLC's `doctor` and `status` commands offer `--json` output with enough detail for FR2 and FR4; where they don't, the dashboard reads the project files read-only (feasibility A1).
- Where AI-DLC records the set-up harnesses can be read from the project files (feasibility A2); FR7 confirms this during design.
- The 5-second refresh interval and 120-second command time limit are defaults chosen here; the person can change them at the gate.
- Corner checks applied: a single-user local tool, so identity, tenant and personal-data corners do not apply; file, format, text, screen and environment corners are covered by FR1.4, FR2.6, FR3.5, FR4.3, FR5.3-FR5.6, FR11.2, NFR4, NFR7 and NFR8.

## Out of Scope

- Multi-user access, logins, or hosting for other machines (`intent-statement.md`).
- Editing AI-DLC files (stages, agents, memory) from the dashboard (`intent-statement.md`).
- Running commands that are not `aidlc` commands (RQ3), except the fixed Kiro IDE launch (NFR14).
- A folder browser on the Start page; folders are typed or pasted (RQ7).
- Running AI-DLC's setup command from the dashboard (FR1.13).
- macOS, Linux, and a dedicated narrow or projected layout (`constraint-register.md` TC-02, NFR11).
- Packaging as a downloadable program (`team-practices.md` Deployment).

## Open Questions

- Whether cloud or AWS use is wanted later (carried from `constraint-register.md`).
- Whether FR10 is built: decided by FR6's go or no-go.
