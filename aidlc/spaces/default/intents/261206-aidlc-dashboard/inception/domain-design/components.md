# Components: AI-DLC V2 Dashboard

Upstream inputs: `requirements.md` (FR and NFR IDs), `stories.md` (US IDs), `team-practices.md`. DQ numbers refer to `domain-design-questions.md`. Decisions are recorded in `decisions.md`.

Decomposition chosen (DQ1): a shared core (CommandRunner, ProjectReader), one feature component per area (including ProjectLauncher for the revised Start page), a LocalServer that serves and pushes to the page, and the DashboardPage in the browser. The dashboard-approval test is a separate component run on purpose (DQ3). Deployment topology and technology choices are decided in later stages.

```yaml
components:
  - name: CommandRunner
    summary: The only place that runs aidlc, safely and with limits.
    behaviour: >
      Runs the aidlc program with an argument list, never through a shell (FR5.3).
      Rejects any request whose first word is not exactly "aidlc", or that contains
      &, |, ;, <, >, a backtick or $( (FR5.3). Stops a run after 120 seconds and
      reports it as timed out (FR5.5). Allows one run at a time per command key, so a
      double request runs once (FR4.4, FR5.6). Reports "AI-DLC could not run on this
      computer" when aidlc is missing or blocked (FR4.3). Never sets an AI-DLC bypass
      switch, Guard Policy or check setting (NFR2). Returns output as plain text only (NFR8).
    responsibilities:
      - Validate a command request before running it
      - Run aidlc without a shell, in the project folder, with a time limit
      - Capture exit code and output, and classify the outcome
      - Prevent duplicate concurrent runs of the same command
    depends_on: []
    dependents:
      - component: WorkflowStatus
        interaction: runs the AI-DLC status command
      - component: DoctorCheck
        interaction: runs the AI-DLC doctor command
      - component: CommandPanel
        interaction: runs listed and typed commands
      - component: HarnessManager
        interaction: runs AI-DLC harness setup and refresh
      - component: GateApproval
        interaction: sends a confirmed approval or change request to AI-DLC
      - component: ApprovalTest
        interaction: runs AI-DLC against the disposable test project
    external_dependencies:
      - name: aidlc command-line program
        kind: other
        purpose: the AI-DLC engine whose commands the dashboard runs
    entities:
      - name: CommandRun
        identifier: runId
        attributes: [runId, arguments, startedAt, finishedAt, exitCode, output, outcome]

  - name: ProjectReader
    summary: Holds the active project folder and reads its AI-DLC files, read-only.
    behaviour: >
      Starts on the folder the dashboard was started in and switches to another folder only
      when ProjectLauncher reports a successful Run AIDLC (FR1.14); every other part reads the
      active folder from here, so all tabs follow the switch. Reads files under the active
      project's .kiro/ and aidlc/ folders and never writes them (NFR3). Stays inside the
      project folder and refuses paths that escape it. Reports a missing or unreadable file
      by name and keeps going with the rest (FR3.5).
    responsibilities:
      - Hold the active project folder and switch it on request from ProjectLauncher
      - Read agent, harness, workflow and questions files read-only
      - Report unreadable or missing files without failing the whole read
    depends_on: []
    dependents:
      - component: ProjectLauncher
        interaction: switch the active project folder after a successful Run AIDLC
      - component: WorkflowStatus
        interaction: reads workflow state where the status command does not give it
      - component: AgentCatalog
        interaction: reads agent definition files
      - component: HarnessManager
        interaction: reads which harnesses are set up
      - component: QuestionWalkthrough
        interaction: reads the current stage's questions file
    external_dependencies:
      - name: Project folder (.kiro/ and aidlc/)
        kind: other
        purpose: source of AI-DLC configuration and workflow records
    entities:
      - name: ProjectInfo
        identifier: projectPath
        attributes: [projectPath, aidlcVersion, startedFolder, switchedAt]

  - name: ProjectLauncher
    summary: The Start page's Greenfield and Brownfield checks and the Run AIDLC action.
    behaviour: >
      Checks a typed folder path (FR1.7): refuses empty, relative and file paths and paths with
      " & | < > ^ % ! or a backtick, naming the character. Greenfield accepts a missing or empty
      folder, where .git, .kiro, aidlc, desktop.ini and .DS_Store don't count as files (FR1.8);
      Brownfield accepts only an existing folder with other files (FR1.10). Reports whether
      AI-DLC is set up there (.kiro and aidlc both present, FR1.11). On Run AIDLC it creates a
      missing Greenfield folder (FR1.9), starts Kiro IDE with the checked folder as its only
      argument, the one program besides aidlc the dashboard may start (FR1.12, NFR14), builds
      the start command with the same rules as the page (FR1.4), and returns AI-DLC's setup
      command for the person to run when AI-DLC isn't set up there (FR1.13); it never runs that
      setup itself. On success it asks ProjectReader to switch the active folder (FR1.14).
      Creating a Greenfield folder is the only write the dashboard makes.
    responsibilities:
      - Check folders for Greenfield and Brownfield
      - Create a missing Greenfield folder
      - Start Kiro IDE on the folder (fixed launch only)
      - Build the start command and give the setup command
      - Trigger the active-folder switch after success
    depends_on:
      - component: ProjectReader
        interaction: switch the active project folder after a successful Run AIDLC
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve folder checks and Run AIDLC requests from the Start page
    external_dependencies:
      - name: Kiro IDE launcher (kiro)
        kind: other
        purpose: open Kiro IDE on the chosen folder
      - name: Local file system
        kind: other
        purpose: inspect the typed folder and create a new Greenfield folder
    entities:
      - name: LaunchRequest
        identifier: requestId
        attributes: [requestId, mode, folderPath, description, folderExists, hasFiles, setUp, createdFolder, openedKiro, startCommand, setupCommand, steps, outcome]

  - name: WorkflowStatus
    summary: Knows where the work is and what is waiting.
    behaviour: >
      Builds a snapshot of the active work: name, plan, phase, current stage, lead agent,
      every stage with its state (Done, Waiting, In progress, Next, Skipped) and progress as
      N of M stages done, where N counts approved stages only (FR2.1-FR2.3). Lists waiting
      gates with their output files (FR2.4). Reports "nothing started" when no work exists
      (FR2.5). Detects when the snapshot changes so the server can push it (DQ2). On a failed
      read keeps the last good snapshot and records why and when (FR2.6).
    responsibilities:
      - Produce the workflow snapshot from AI-DLC's status output and files
      - Detect snapshot changes
      - Keep the last good snapshot when a read fails
    depends_on:
      - component: CommandRunner
        interaction: run the AI-DLC status command
        style: sync
      - component: ProjectReader
        interaction: read workflow files the status command does not cover
        style: sync
    dependents:
      - component: LocalServer
        interaction: get the snapshot and change notices to push to the page
      - component: QuestionWalkthrough
        interaction: know the current stage
      - component: GateApproval
        interaction: know which stage is waiting
    entities:
      - name: WorkflowSnapshot
        identifier: snapshotTime
        attributes: [snapshotTime, workName, plan, phase, currentStage, leadAgent, stages, approvedCount, totalCount, waitingGates, lastError]

  - name: AgentCatalog
    summary: Lists the project's agents and what each does.
    behaviour: >
      Lists every agent defined in .kiro/agents/ with its display name and description
      (FR3.1), marks the product lead and architecture reviewer as "Review only" (FR3.3),
      filters by name or description (FR3.4), shows "Could not read" for an unreadable file
      (FR3.5) and reports when no agents are found (FR3.6).
    responsibilities:
      - Build the agent list from agent files
      - Mark review-only agents
    depends_on:
      - component: ProjectReader
        interaction: read agent definition files
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve the agent list to the page
    entities:
      - name: AgentProfile
        identifier: agentName
        attributes: [agentName, displayName, description, reviewOnly, readError]

  - name: DoctorCheck
    summary: Runs AI-DLC's doctor and turns the result into groups.
    behaviour: >
      Runs AI-DLC's own doctor check and reports one group per section with Pass, Warning
      or Problem and its count, plus the summary line, with the same counts as the terminal
      (FR4.1). Keeps the raw output for "Show raw output" (FR4.2). Orders problems and
      warnings first (FR4.5). The overall result also feeds the Start tab (FR1.3, FR1.5).
    responsibilities:
      - Run doctor and interpret its output into groups and counts
      - Keep the raw output
    depends_on:
      - component: CommandRunner
        interaction: run the AI-DLC doctor command
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve doctor results to the Start and Doctor tabs
    entities:
      - name: DoctorReport
        identifier: runAt
        attributes: [runAt, overall, problemCount, warningCount, groups, rawOutput]

  - name: CommandPanel
    summary: The fixed list of AI-DLC commands and running them on request.
    behaviour: >
      Holds a fixed list of AI-DLC commands written into the dashboard, each with a one-line
      explanation and a read-only mark (FR5.1, DQ4/DQ5). Read-only commands run at once;
      every other command, listed or typed, needs the user's confirmation first (FR5.2,
      FR5.3). A typed command that exactly matches a read-only listed command runs without
      confirmation.
    responsibilities:
      - Own the command list and read-only marks
      - Decide whether a request needs confirmation
      - Pass confirmed requests to CommandRunner
    depends_on:
      - component: CommandRunner
        interaction: run listed and typed commands
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve the list and run requests from the Commands tab
    entities:
      - name: CommandDefinition
        identifier: commandText
        attributes: [commandText, group, explanation, readOnly]

  - name: HarnessManager
    summary: Shows which harnesses are set up and sets them up.
    behaviour: >
      Lists the harnesses AI-DLC supports, each Set up or Not set up, with the current one
      In use (FR7.1). Flags a harness set up on an older AI-DLC release (FR7.2). Runs AI-DLC's
      own harness setup or refresh only after the user confirms (FR8.1, FR8.2). Provides the
      current harness name and how to open it for the Start tab (FR1.2).
    responsibilities:
      - Build the harness status list
      - Run harness setup and refresh through CommandRunner
    depends_on:
      - component: ProjectReader
        interaction: read which harnesses are set up and on which release
        style: sync
      - component: CommandRunner
        interaction: run harness setup and refresh
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve harness status and setup requests
    entities:
      - name: HarnessStatus
        identifier: harnessName
        attributes: [harnessName, setUp, inUse, setupRelease, needsRefresh, openInstructions]

  - name: QuestionWalkthrough
    summary: Presents the current stage's open questions one at a time.
    behaviour: >
      Reads the current stage's questions file and presents unanswered questions with their
      options and an Other field (FR9.1), says "No questions waiting" when there are none
      (FR9.2), and builds a reply such as "Q1: 2, Q2: 1" from the chosen answers (FR9.3).
      It never saves answers: the reply is only copied for the person to paste into the chat.
    responsibilities:
      - Find and parse open questions for the current stage
      - Build the reply text from chosen answers
    depends_on:
      - component: ProjectReader
        interaction: read the questions file
        style: sync
      - component: WorkflowStatus
        interaction: know the current stage
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve questions and build replies
    entities:
      - name: QuestionSet
        identifier: stageSlug
        attributes: [stageSlug, questions, chosenAnswers, replyText]

  - name: GateApproval
    summary: Approves a waiting stage or requests changes, only after a "go".
    behaviour: >
      Available only when the approval test result is "go" (FR10.1). Sends an approval or
      change request for the waiting stage only after the user confirms (FR10.2). When AI-DLC
      refuses, reports that the approval must be given in the chat and offers the reply text
      (FR10.3). Never switches an AI-DLC check off to make an approval succeed (NFR2).
    responsibilities:
      - Check the go/no-go result before offering approvals
      - Send confirmed approvals and change requests through CommandRunner
      - Report refusals with the chat fallback
    depends_on:
      - component: CommandRunner
        interaction: send the confirmed approval or change request
        style: sync
      - component: WorkflowStatus
        interaction: know which stage is waiting
        style: sync
      - component: ApprovalTest
        interaction: read the latest recorded go or no-go result
        style: sync
    dependents:
      - component: LocalServer
        interaction: serve approval requests from the Status tab
    entities:
      - name: ApprovalRequest
        identifier: requestId
        attributes: [requestId, stageSlug, choice, reason, confirmedAt, outcome, refusalMessage]
        references:
          - entity: ApprovalTestResult
            owned_by: ApprovalTest
            relationship: each approval request is allowed only when the latest test result is "go"

  - name: ApprovalTest
    summary: Separate test script that decides go or no-go for dashboard approvals.
    behaviour: >
      Run on purpose by a developer, outside the dashboard screens (DQ3). Creates and uses a
      disposable test project only, never real work (FR6.2). Tries a confirmed approval with
      all AI-DLC checks on (FR6.1) and records "go" or "no-go" with AI-DLC's message (FR6.3).
      Never switches a check off (FR6.4, NFR2).
    responsibilities:
      - Set up and remove the disposable test project
      - Attempt the approval and record the result
    depends_on:
      - component: CommandRunner
        interaction: run AI-DLC against the test project
        style: sync
    dependents:
      - component: GateApproval
        interaction: read the latest recorded go or no-go result
    entities:
      - name: ApprovalTestResult
        identifier: testedAt
        attributes: [testedAt, aidlcVersion, result, message]

  - name: LocalServer
    summary: Serves the page and data on this computer only, and pushes changes.
    behaviour: >
      Accepts connections only on the local loopback address and rejects requests whose Host
      or Origin is not that address (NFR1). Starts with one command and prints the address to
      open (NFR5, FR1.1). Serves the page and each feature's data, passes requests to the
      feature components, and pushes workflow changes to the open page as they happen (DQ2,
      FR2.6). Enforces every rule on the server side, whatever the page already checked.
    responsibilities:
      - Bind to the loopback address only and check Host and Origin
      - Serve the page and route requests to feature components
      - Push workflow snapshot changes to the page
    depends_on:
      - component: WorkflowStatus
        interaction: get snapshots and change notices
        style: event
      - component: AgentCatalog
        interaction: get the agent list
        style: sync
      - component: DoctorCheck
        interaction: run doctor and get results
        style: sync
      - component: CommandPanel
        interaction: get the command list and run commands
        style: sync
      - component: HarnessManager
        interaction: get harness status and run setup
        style: sync
      - component: QuestionWalkthrough
        interaction: get questions and build replies
        style: sync
      - component: GateApproval
        interaction: send approvals and change requests
        style: sync
      - component: ProjectLauncher
        interaction: check folders and run Run AIDLC for the Start page
        style: sync
    dependents:
      - component: DashboardPage
        interaction: load the page, fetch data, receive pushed changes, send actions
    entities: []

  - name: DashboardPage
    summary: The browser page with the seven tabs.
    behaviour: >
      Shows the tabs Start, Status, Agents, Doctor, Commands, Harnesses, Questions, always
      opening on Start (FR1.1, FR11.1). The Start page shows a Greenfield card and a Brownfield
      card, each previewing the /aidlc start command live from the user's text with the same
      rules ProjectLauncher uses (FR1.4), and disables Run AIDLC and Copy while the last doctor
      run reports a Problem (FR1.5). The header shows the active project folder (FR1.14). Shows confirm dialogs, result cards, the waiting
      badge and title, loading, empty and error views, light and dark themes, and meets
      WCAG 2.1 AA (FR11.2, NFR9, NFR10, NFR11). Shows all output as plain text (NFR8).
    responsibilities:
      - Render every tab and state
      - Build the start command
      - Show confirm dialogs before workflow-changing actions
    depends_on:
      - component: LocalServer
        interaction: load data, receive pushed changes, send actions
        style: sync
    dependents: []
    entities:
      - name: StartCommand
        identifier: descriptionText
        attributes: [descriptionText, builtCommand, copyEnabled, disabledReason]
```

## Component Diagram

```mermaid
graph TD
  DashboardPage -->|data, actions| LocalServer
  LocalServer -->|snapshots, changes| WorkflowStatus
  LocalServer --> AgentCatalog
  LocalServer --> DoctorCheck
  LocalServer --> CommandPanel
  LocalServer --> HarnessManager
  LocalServer --> QuestionWalkthrough
  LocalServer --> GateApproval
  LocalServer --> ProjectLauncher
  ProjectLauncher -->|switch active folder| ProjectReader
  GateApproval -->|go or no-go result| ApprovalTest
  WorkflowStatus -->|status command| CommandRunner
  WorkflowStatus -->|workflow files| ProjectReader
  AgentCatalog -->|agent files| ProjectReader
  DoctorCheck -->|doctor command| CommandRunner
  CommandPanel -->|run| CommandRunner
  HarnessManager -->|harness files| ProjectReader
  HarnessManager -->|setup| CommandRunner
  QuestionWalkthrough -->|questions file| ProjectReader
  QuestionWalkthrough -->|current stage| WorkflowStatus
  GateApproval -->|approve| CommandRunner
  GateApproval -->|waiting stage| WorkflowStatus
  ApprovalTest -->|test project| CommandRunner
```

Text fallback: the page talks only to LocalServer; LocalServer calls the eight feature components; the feature components use CommandRunner to run `aidlc` and ProjectReader to read files; ProjectLauncher starts Kiro IDE itself and asks ProjectReader to switch the active folder; QuestionWalkthrough and GateApproval also ask WorkflowStatus for the current or waiting stage; GateApproval reads ApprovalTest's recorded result; ApprovalTest is run separately and uses CommandRunner.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| CommandRunner | Runs `aidlc` safely, no shell, with limits | none | WorkflowStatus, DoctorCheck, CommandPanel, HarnessManager, GateApproval, ApprovalTest | CommandRun |
| ProjectReader | Holds the active folder; reads `.kiro/` and `aidlc/` read-only | none | ProjectLauncher, WorkflowStatus, AgentCatalog, HarnessManager, QuestionWalkthrough | ProjectInfo |
| ProjectLauncher | Start page checks and Run AIDLC | ProjectReader | LocalServer | LaunchRequest |
| WorkflowStatus | Where the work is, what is waiting | CommandRunner, ProjectReader | LocalServer, QuestionWalkthrough, GateApproval | WorkflowSnapshot |
| AgentCatalog | Agents and what they do | ProjectReader | LocalServer | AgentProfile |
| DoctorCheck | Doctor result as groups | CommandRunner | LocalServer | DoctorReport |
| CommandPanel | Fixed command list, confirm rule | CommandRunner | LocalServer | CommandDefinition |
| HarnessManager | Harness status and setup | ProjectReader, CommandRunner | LocalServer | HarnessStatus |
| QuestionWalkthrough | Open questions, reply text | ProjectReader, WorkflowStatus | LocalServer | QuestionSet |
| GateApproval | Approvals after "go" | CommandRunner, WorkflowStatus, ApprovalTest | LocalServer | ApprovalRequest |
| ApprovalTest | Go/no-go test script | CommandRunner | GateApproval | ApprovalTestResult |
| LocalServer | Local-only server, routing, push | WorkflowStatus, AgentCatalog, DoctorCheck, CommandPanel, HarnessManager, QuestionWalkthrough, GateApproval, ProjectLauncher | DashboardPage | none |
| DashboardPage | The browser page | LocalServer | none | StartCommand |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| CommandRun | CommandRunner | runId | runId, arguments, startedAt, finishedAt, exitCode, output, outcome | none |
| ProjectInfo | ProjectReader | projectPath | projectPath, aidlcVersion, startedFolder, switchedAt | none |
| LaunchRequest | ProjectLauncher | requestId | requestId, mode, folderPath, description, folderExists, hasFiles, setUp, createdFolder, openedKiro, startCommand, setupCommand, steps, outcome | none |
| WorkflowSnapshot | WorkflowStatus | snapshotTime | snapshotTime, workName, plan, phase, currentStage, leadAgent, stages, approvedCount, totalCount, waitingGates, lastError | none |
| AgentProfile | AgentCatalog | agentName | agentName, displayName, description, reviewOnly, readError | none |
| DoctorReport | DoctorCheck | runAt | runAt, overall, problemCount, warningCount, groups, rawOutput | none |
| CommandDefinition | CommandPanel | commandText | commandText, group, explanation, readOnly | none |
| HarnessStatus | HarnessManager | harnessName | harnessName, setUp, inUse, setupRelease, needsRefresh, openInstructions | none |
| QuestionSet | QuestionWalkthrough | stageSlug | stageSlug, questions, chosenAnswers, replyText | none |
| ApprovalRequest | GateApproval | requestId | requestId, stageSlug, choice, reason, confirmedAt, outcome, refusalMessage | ApprovalTestResult (ApprovalTest) |
| ApprovalTestResult | ApprovalTest | testedAt | testedAt, aidlcVersion, result, message | none |
| StartCommand | DashboardPage | descriptionText | descriptionText, builtCommand, copyEnabled, disabledReason | none |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| CommandRunner | `aidlc` command-line program | other | The AI-DLC engine whose commands are run |
| ProjectReader | Project folder (`.kiro/`, `aidlc/`) | other | AI-DLC configuration and workflow records |
| ProjectLauncher | Kiro IDE launcher (`kiro`) | other | Open Kiro IDE on the chosen folder |
| ProjectLauncher | Local file system | other | Inspect the typed folder; create a new Greenfield folder |

## Rationale

| Component | Why it is a separate building block |
|---|---|
| CommandRunner | Distinct concern: the one safety boundary for running programs (FR5.3, NFR2); every feature that runs `aidlc` goes through it, so the rules live in one place |
| ProjectReader | Distinct concern: the read-only, stay-inside-the-project boundary for files (NFR3), and the single owner of which folder is active (FR1.14) |
| ProjectLauncher | Distinct concern and boundary: the only part allowed to start a program other than `aidlc` (NFR14) and the only part that writes (creating a Greenfield folder), kept apart from CommandRunner so the "only aidlc" rule there stays absolute |
| WorkflowStatus | Distinct data and change rate: the snapshot changes constantly and drives push updates |
| AgentCatalog | Distinct data: agent files, rarely change |
| DoctorCheck | Distinct concern: interpreting doctor output into groups and counts |
| CommandPanel | Distinct data: the fixed command list and the confirm rule |
| HarnessManager | Distinct data and action: harness files plus setup runs |
| QuestionWalkthrough | Distinct data: questions files and reply building; nice-to-have, can ship later |
| GateApproval | Distinct lifecycle: only exists after a "go"; can be left out without touching others |
| ApprovalTest | Distinct lifecycle: run on purpose by a developer against a disposable project, never from the screens |
| LocalServer | Distinct concern: network boundary and the local-only rule (NFR1) |
| DashboardPage | Distinct runtime: runs in the browser, not on the server |

### Alternatives Rejected

- **One self-contained part per tab (DQ1 option B):** rejected because every tab would run commands and read files itself, spreading the command-safety and read-only rules across seven places.
- **Page asks for status every 5 seconds (DQ2 option A):** rejected in favour of push, chosen by the person.

## Assumptions & Open Questions

- [assumption] The exact push mechanism and the file format of the approval test result are decided in Contract Design and Functional Design.
- The LocalServer to WorkflowStatus `event` edge is a subscription (LocalServer asks for changes and pushes them on); the page to LocalServer edge is a request with pushed replies.
