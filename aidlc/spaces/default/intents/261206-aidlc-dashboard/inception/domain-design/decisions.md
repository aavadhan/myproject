# Architecture Decisions: AI-DLC V2 Dashboard

Upstream inputs: `requirements.md`, `stories.md`, `team-practices.md`, `components.md`. DQ numbers refer to `domain-design-questions.md`. All ADRs dated 2026-12-06, status Accepted pending the Domain Design gate.

## ADR-001: Shared core with one feature component per area

- **Context:** Seven tabs need to run `aidlc` and read project files. Running programs and reading files carry the two main safety rules: no shell and no non-`aidlc` commands (FR5.3, NFR2), and read-only file access (NFR3). The person chose a shared core (DQ1).
- **Decision:** Put all command running in CommandRunner and all file reading in ProjectReader. Each area (status, agents, doctor, commands, harnesses, questions, approvals) gets its own feature component that uses the core.
- **Consequences:** Positive: the safety rules are written and tested once; feature components stay small and can ship in any order (nice-to-haves can be left out). Negative: every feature depends on the core, so the core must be built and tested first.
- **Alternatives Rejected:** One self-contained part per tab: simpler at first, but repeats the safety rules seven times and makes one missed rule a security hole.
- **Security:** concentrating command execution in one component is the main defence against command injection.

## ADR-002: Run aidlc only through CommandRunner, without a shell

- **Context:** The command panel accepts typed text (FR5.3). Passing text to a shell would let `&`, `|` and similar characters run other programs. The dashboard must never switch an AI-DLC check off (NFR2).
- **Decision:** CommandRunner accepts only requests whose first word is exactly `aidlc`, rejects the listed shell characters, runs the program with an argument list and no shell, applies a 120-second limit, and never sets AI-DLC bypass switches, the Guard Policy or check settings.
- **Consequences:** Positive: typed text cannot start another program. Negative: commands that need shell features (pipes, redirects) cannot run from the dashboard, which is intended. A typed `aidlc` command could still change AI-DLC settings after its confirm step; the requirements review (R-01) accepted this as a risk.
- **Alternatives Rejected:** Running typed text through PowerShell: rejected for command injection. Allowing only the fixed list: rejected because the person chose to allow typed `aidlc` commands (RQ3).
- **Security:** the first-word check, character block list and no-shell execution are layered so that one failing check does not open the system.

## ADR-003: The server pushes workflow changes to the page

- **Context:** Status must stay current while the page is open (FR2.6). The person chose push over the page asking every 5 seconds (DQ2).
- **Decision:** WorkflowStatus detects changes in the workflow snapshot and LocalServer pushes the new snapshot to the open page. The page keeps a Refresh button and shows the last update time.
- **Consequences:** Positive: updates arrive as soon as they are detected; the page does no polling. Negative: the server keeps a connection open per page and must still check AI-DLC regularly to detect changes, so it adds moving parts; reconnect after a dropped connection must be handled.
- **Alternatives Rejected:** The page asks every 5 seconds: simpler and stateless, rejected by the person's choice.
- **Security:** the push connection is subject to the same local-only and Origin checks as every request (NFR1).

## ADR-004: The approval test is a separate script

- **Context:** Whether dashboard approvals can work depends on whether AI-DLC accepts them with its checks on (FR6). The test must use a disposable project and never real work (FR6.2). The person chose a separate script (DQ3).
- **Decision:** ApprovalTest is its own component, run on purpose by a developer outside the dashboard screens. It records an ApprovalTestResult that GateApproval reads before offering approvals.
- **Consequences:** Positive: nobody can trigger the test by accident from the screens; GateApproval stays switched off until a "go" exists. Negative: someone has to remember to run it, and rerun it after an AI-DLC upgrade.
- **Alternatives Rejected:** A hidden developer panel in the dashboard: rejected because a screen button could be pressed against real work.
- **Security:** the test never switches a check off (FR6.4).

## ADR-005: Fixed command list written into the dashboard

- **Context:** The command panel needs an explanation and a read-only mark for each command (FR5.1, FR5.2). AI-DLC's help output does not say which commands are read-only. The person first chose to read the list from help (DQ4) and then changed it to a fixed list (DQ5).
- **Decision:** CommandPanel owns a fixed list of CommandDefinitions, each with its text, group, explanation and read-only mark.
- **Consequences:** Positive: the confirm rule is decided by data we control and can test. Negative: the list must be updated by hand when AI-DLC adds or renames commands; a removed command fails with AI-DLC's own message.
- **Alternatives Rejected:** Read from help at start-up: rejected because help cannot tell which commands are read-only. Fixed list checked against help: rejected as extra complexity for the first release.
- **Security:** a command is treated as workflow-changing unless the fixed list marks it read-only, so unknown commands always get a confirm step.

## ADR-006: Read project files only through ProjectReader, read-only

- **Context:** Some status details may not be in AI-DLC's command output (feasibility A1, A2). The dashboard must never write AI-DLC files (NFR3).
- **Decision:** ProjectReader is the only component that reads `.kiro/` and `aidlc/`, opens files read-only, refuses paths outside the project folder, and reports unreadable files by name.
- **Consequences:** Positive: no feature can write AI-DLC files by accident; path escapes are blocked in one place. Negative: when AI-DLC changes its file layout, ProjectReader and the features that use it need updating (feasibility R5).
- **Alternatives Rejected:** Each feature reads files directly: rejected for the same reason as ADR-001's option B.
- **Security:** blocks reading outside the project folder.

## ADR-007: The start command preview is built in the page, and again by ProjectLauncher

- **Context:** The Start page shows `/aidlc "<text>"` live as the user types (FR1.4), and the Run AIDLC result shows the same command (FR1.12). Nothing is run; the text is pasted into the Kiro chat.
- **Decision:** DashboardPage owns StartCommand and builds the live preview; ProjectLauncher builds the same command for the Run AIDLC result. Both follow one written rule (collapse whitespace, escape `\` and `"`, cut at 500 characters, bare `/aidlc` when empty), and a shared test table checks both give the same output.
- **Consequences:** Positive: instant feedback while typing, and the result is right even if the page is out of date. Negative: the rule exists in two places and must be kept in step by the shared test table.
- **Alternatives Rejected:** Build it only on the server: rejected because every keystroke would need a round trip. Build it only in the page: rejected because the Run AIDLC result should not depend on what the page sent.
- **Security:** the built text is only copied to the clipboard, never run.

## ADR-008: ProjectLauncher is the only part that starts a program other than aidlc

- **Context:** Run AIDLC must open Kiro IDE on the chosen folder (FR1.12), an exception to the "only `aidlc` commands" rule (NFR14). It also creates a new Greenfield folder (FR1.9). AI-DLC's protection does not let the dashboard run AI-DLC's setup for the person (FR1.13).
- **Decision:** A separate ProjectLauncher component checks the folder, creates it when needed, starts only `kiro` with the checked folder as its only argument, and returns the setup command for the person to run. CommandRunner keeps its absolute "only `aidlc`" rule.
- **Consequences:** Positive: the exception lives in one small, testable place; nothing typed in the command panel can reach it. Negative: two components start programs, so both need their own launch tests. On Windows `kiro` is a `.cmd` file run through `cmd.exe`, so the folder path is checked against the characters `cmd.exe` treats specially (FR1.7) before launch.
- **Alternatives Rejected:** Let CommandRunner also start `kiro`: rejected because it would weaken CommandRunner's single rule. Run AI-DLC's setup from the dashboard: rejected because AI-DLC's protection forbids it.
- **Security:** fixed program, fixed argument shape, path checked first, no typed command can trigger it.

## ADR-009: ProjectReader owns the active project folder

- **Context:** After Run AIDLC every tab must show the chosen folder (FR1.14), while the dashboard first shows the folder it was started in.
- **Decision:** ProjectReader holds the active folder; ProjectLauncher asks it to switch only after a successful Run AIDLC. Every other part reads the active folder from ProjectReader and runs `aidlc` there.
- **Consequences:** Positive: one place decides which folder is active, so tabs can't disagree. Negative: a switch while a command is running must be handled (the running command finishes in the old folder; new requests use the new one). The choice is not kept after the dashboard restarts.
- **Alternatives Rejected:** Each tab keeps its own folder: rejected because tabs could show different projects. Restart the dashboard on the new folder: rejected because it would drop the page and its state.
- **Security:** the switched folder has already passed ProjectLauncher's checks.
