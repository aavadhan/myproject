# Business Rules: U1 u1-core

Upstream inputs: `requirements.md` (FR and NFR IDs), `stories.md` (acceptance criteria), `contract-summary.md` (C1, C2, C3, C9), `functional-design-questions.md` (FQ1-FQ5).

```yaml
rules:
  # BR1 Local only
  - id: BR1.1
    statement: Every listener binds to 127.0.0.1 only.
    category: constraint
    applies_to: LocalServer
    trigger: start-up
    logic: IF a listener would bind to any other address THEN start-up stops with a message.
    violation: start-up fails; nothing listens
    source: NFR1
  - id: BR1.2
    statement: A request's Host must be 127.0.0.1:<port> or localhost:<port>.
    category: authorization
    applies_to: every page request and WebSocket handshake
    trigger: request received
    logic: IF Host is missing or not one of those THEN refuse.
    violation: 403 NOT_LOCAL; nothing else runs
    source: NFR1
  - id: BR1.3
    statement: A request that carries an Origin must come from http://127.0.0.1:<port> or http://localhost:<port>.
    category: authorization
    applies_to: every page request and WebSocket handshake
    trigger: request received
    logic: IF Origin is present and not one of those THEN refuse.
    violation: 403 NOT_LOCAL; the WebSocket handshake is refused with the same status
    source: NFR1
  - id: BR1.4
    statement: Every internal call carries the internal token, made fresh at each start and never sent to the page.
    category: authorization
    applies_to: every /internal/v1 path, including /project, /push and /registry
    trigger: internal request received
    logic: IF X-Internal-Token is missing or differs THEN refuse.
    violation: 401 BAD_INTERNAL_TOKEN
    source: NFR1, Contract Design C2-C10

  # BR2 Running aidlc
  - id: BR2.1
    statement: Only the aidlc program can be run.
    category: validation
    applies_to: CommandRun
    trigger: run requested
    logic: IF the first argument is not "aidlc" THEN refuse; the typed text stays in the box.
    violation: 400 REJECTED_COMMAND "Only aidlc commands can be run here"
    source: FR5.3
  - id: BR2.2
    statement: Arguments may not contain shell characters.
    category: validation
    applies_to: CommandRun
    trigger: run requested
    logic: IF any argument contains one of & | < > ^ % ! ` " or a line break THEN refuse and name the first one found.
    violation: 400 BLOCKED_CHARACTER naming the character
    source: FR5.3
  - id: BR2.3
    statement: A run's whole argument list must match one allow-list entry; read-only entries run at once, other entries only with confirmation.
    category: authorization
    applies_to: CommandRun, AllowedCommand
    trigger: run requested
    logic: Match the arguments after "aidlc" against each entry - the leading pattern exactly, then every remaining argument must be one of the entry's allowedOptions or a value slot it declares; IF no entry matches the whole list THEN refuse. IF the matched entry is not read-only and confirmed is false THEN ask for confirmation; ELSE run. A typed command that matches a non-read-only entry opens the confirm dialog (AC5.3.4); one that matches no entry is refused.
    violation: 400 REJECTED_COMMAND "This aidlc command isn't available from the dashboard"; or 428 CONFIRMATION_REQUIRED
    source: FR5.2, FR5.3, FQ1
  - id: BR2.4
    statement: Nothing that weakens AI-DLC's checks can run or join the allow-list.
    category: policy
    applies_to: CommandRun, AllowedCommand, Registration
    trigger: start-up, registration, and every run request
    logic: IF the full argument list of a run, or any entry's pattern, allowedOptions or value slot, contains --bypass, an AIDLC_DISABLE_ or AIDLC_SKIP_ name, --guard-policy relaxed or off, config set guard.<anything> off, plan-approval off, summary-confirmation off, --review none, or --sensors off THEN refuse it. This check runs on the actual arguments of every run, after the allow-list match, as a second line of defence.
    violation: 400 REJECTED_COMMAND naming the argument for a run; 400 BAD_REGISTRATION naming the pattern for a registration; the core's own list fails its start-up self-check
    source: NFR2, FQ1
  - id: BR2.5
    statement: aidlc is started from an argument list with no shell.
    category: constraint
    applies_to: CommandRun
    trigger: run started
    logic: Pass the arguments straight to the aidlc program; never build a command line string.
    violation: not applicable (design constraint, tested)
    source: FR5.3
  - id: BR2.6
    statement: A run works in the active project folder at the moment it starts and keeps that folder to the end.
    category: constraint
    applies_to: CommandRun
    trigger: run started
    logic: workingFolder = ProjectInfo.projectPath at start; a later switch does not move a running command.
    violation: not applicable
    source: FR1.14, FQ3
  - id: BR2.7
    statement: A run is stopped after 120 seconds.
    category: constraint
    applies_to: CommandRun
    trigger: 120 seconds after start
    logic: IF still running THEN stop it and set outcome timed-out; this is a result, not an error. A requested limit above 120 seconds is refused.
    violation: outcome timed-out with "Stopped after 120 seconds"; 400 REJECTED_COMMAND for a limit above 120
    source: FR5.5
  - id: BR2.8
    statement: One run per key at a time; different keys run side by side.
    category: constraint
    applies_to: CommandRun
    trigger: run requested
    logic: IF a run with the same runKey is running THEN refuse; ELSE run.
    violation: 409 ALREADY_RUNNING
    source: FR5.6, FR4.4
  - id: BR2.9
    statement: A missing or blocked aidlc gives one Problem with fix steps.
    category: policy
    applies_to: CommandRun
    trigger: the program is not found, or starting it fails with access denied
    logic: Set outcome unavailable and return the fix steps - check it is installed and on PATH, allow it in the sandbox or security software, reopen the tool.
    violation: 503 AIDLC_UNAVAILABLE "AI-DLC could not run on this computer"
    source: FR4.3
  - id: BR2.10
    statement: The page gets at most 1 MB of a run's output.
    category: constraint
    applies_to: CommandRun
    trigger: run result sent to the page
    logic: IF output is over 1 MB THEN send the first 1 MB and a note saying how much was left out. The server keeps at most 10 MB of a run's output while it runs (anything beyond is dropped and counted); that copy stays readable by runId through the runner's output read until the next run with the same key.
    violation: not applicable
    source: FQ5, Contract Design open question C1

  # BR3 Reading project files
  - id: BR3.1
    statement: Reads stay inside the active project folder's .kiro/ and aidlc/ folders.
    category: authorization
    applies_to: ProjectReader
    trigger: read or list requested
    logic: Resolve the path, following links; IF it is not under <projectPath>/.kiro or <projectPath>/aidlc THEN refuse. Static page files are resolved the same way under the static folder.
    violation: 400 PATH_OUTSIDE_PROJECT; 404 for static files
    source: NFR3
  - id: BR3.2
    statement: AI-DLC's files are never written.
    category: constraint
    applies_to: ProjectReader
    trigger: always
    logic: ProjectReader offers no write operation; changes happen only through aidlc commands.
    violation: not applicable
    source: NFR3
  - id: BR3.3
    statement: The active folder starts as the folder the dashboard was started in and changes only through /switch, called by the one unit allowed to switch it, after a successful Run AIDLC.
    category: policy
    applies_to: ProjectInfo
    trigger: start-up; /switch
    logic: Exactly one registration may declare switchesFolder (U2's ProjectLauncher). IF /switch comes from a unit that did not declare it, or the folder does not exist THEN refuse; ELSE switch and record the requestId of the LaunchRequest it names.
    violation: 403 SWITCH_NOT_ALLOWED (an additive error code) for any other unit; 400 PATH_NOT_FOLDER for a missing folder
    source: FR1.14
  - id: BR3.4
    statement: Unreadable files are reported by name and the rest is still read.
    category: policy
    applies_to: ProjectReader
    trigger: read fails
    logic: Return FILE_UNREADABLE or FILE_NOT_FOUND for that file only.
    violation: 422 FILE_UNREADABLE or 404 FILE_NOT_FOUND
    source: FR3.5

  # BR4 Registration and routing
  - id: BR4.1
    statement: Each page action belongs to exactly one unit.
    category: validation
    applies_to: Registration
    trigger: registration
    logic: IF an action is already registered THEN reject the new registration.
    violation: 409 ACTION_TAKEN
    source: Contract Design C9, FQ2
  - id: BR4.2
    statement: Registrations are checked before they are accepted.
    category: validation
    applies_to: Registration
    trigger: registration
    logic: IF pathPrefix is not under /internal/v1/, a method is not GET or POST, or an action is not in "<area>.<verb>" form THEN reject.
    violation: 400 BAD_REGISTRATION
    source: Contract Design C9
  - id: BR4.3
    statement: Registration is the source of truth for page actions at run time.
    category: policy
    applies_to: LocalServer
    trigger: page request received
    logic: Route an action to the unit that registered it; IF none did THEN answer UNKNOWN_ACTION, so a tab whose unit isn't built yet shows an error card.
    violation: reply ok false with UNKNOWN_ACTION
    source: Contract Design C1, C9 (accepted finding R-12)
  - id: BR4.4
    statement: Units push only events they declared; the core forwards pushes and never calls a feature unit by name.
    category: policy
    applies_to: LocalServer
    trigger: /push received
    logic: IF the event is not in the unit's pushEvents THEN refuse; ELSE send it to every open PageConnection.
    violation: 400 UNDECLARED_EVENT
    source: FQ2 (accepted findings R-02, R-07)
  - id: BR4.5
    statement: A registration is accepted whole or not at all, and a unit registering again replaces its earlier registration.
    category: constraint
    applies_to: Registration
    trigger: registration
    logic: Check every action, command and event first; IF any fails THEN keep nothing from this request. IF the unit is already registered THEN replace its actions, events, hook and commands in one step (a unit restarted).
    violation: 400 BAD_REGISTRATION or 409 ACTION_TAKEN for the whole request
    source: Contract Design C9
  - id: BR4.6
    statement: Each page action waits as long as its kind of work needs.
    category: constraint
    applies_to: RegisteredAction
    trigger: page request routed
    logic: An action declares timeoutSeconds - default 10; an action that runs aidlc declares up to 130 (the 120-second run limit plus 10 seconds to report). IF the unit does not answer in time THEN reply with the run still noted as running, never as failed.
    violation: reply ok false with INTERNAL_ERROR only when the unit is unreachable
    source: FR5.5, Contract Design timeouts

  # BR5 Folder switch
  - id: BR5.1
    statement: On a switch every registered switch hook is called at the same time, with a 5-second overall limit.
    category: policy
    applies_to: SwitchResult
    trigger: /switch accepted
    logic: Set the new projectPath; call every onSwitch together; after all return or 5 seconds pass, push project.switched with refreshNeeded listing units that failed or ran out of time.
    violation: not applicable
    source: FR1.14, FQ3 (accepted findings R-08, R-09)
  - id: BR5.2
    statement: Tabs named in refreshNeeded show "Refresh needed".
    category: policy
    applies_to: DashboardPage frame
    trigger: project.switched received
    logic: Mark those tabs; a Refresh on the tab clears the mark.
    violation: not applicable
    source: FQ3
  - id: BR5.3
    statement: A failed Run AIDLC changes no folder.
    category: constraint
    applies_to: ProjectInfo
    trigger: Run AIDLC fails
    logic: No /switch is sent, so every tab keeps its folder.
    violation: not applicable
    source: FR1.14
  - id: BR5.4
    statement: One folder switch at a time.
    category: constraint
    applies_to: SwitchResult
    trigger: /switch received
    logic: IF a switch is still calling its hooks THEN refuse the new one.
    violation: 409 ALREADY_RUNNING
    source: FR1.14

  # BR6 Errors
  - id: BR6.1
    statement: Every error uses the one shape - code, message, fix - with a matching HTTP status on HTTP boundaries.
    category: policy
    applies_to: ErrorReply
    trigger: any error
    logic: 400 rejected input, 401 bad token, 403 not local, 404 not found, 409 already running or taken, 422 unreadable, 428 confirmation required, 503 aidlc unavailable, 500 internal error.
    violation: not applicable
    source: Contract Design CQ4 (accepted finding R-14)
  - id: BR6.2
    statement: Unexpected server errors show a fixed message and an error number; details go to the server window only.
    category: policy
    applies_to: ErrorReply
    trigger: unexpected failure
    logic: Log the full error with a new short number; reply INTERNAL_ERROR "Something went wrong in the dashboard" with that number in the fix text.
    violation: not applicable
    source: FQ4 (OWASP A02:2025)

  # BR7 Page frame
  - id: BR7.1
    statement: The page opens on Start, with the tabs in a fixed order and the active folder and AI-DLC version in the header.
    category: constraint
    applies_to: DashboardPage frame
    trigger: page load
    logic: Tabs read Start, Status, Agents, Doctor, Commands, Harnesses, Questions; Start is selected.
    violation: not applicable
    source: FR11.1, FR1.14
  - id: BR7.2
    statement: The theme follows the computer's light or dark setting.
    category: constraint
    applies_to: DashboardPage frame
    trigger: page load and setting change
    logic: Use the dark theme when the system prefers dark, otherwise light.
    violation: not applicable
    source: NFR10
  - id: BR7.3
    statement: Everything works by keyboard; arrow keys move between tabs; dialogs keep focus until closed.
    category: constraint
    applies_to: DashboardPage frame, confirm dialog
    trigger: keyboard use
    logic: Tab pattern on the tab bar; focus trapped in an open dialog and returned on close.
    violation: not applicable
    source: NFR9
  - id: BR7.4
    statement: Each tab shows a distinct loading, empty or error view.
    category: constraint
    applies_to: DashboardPage frame
    trigger: tab state changes
    logic: Loading shows "Loading..."; empty shows the tab's empty text; error shows an error card with message and fix.
    violation: not applicable
    source: FR11.2
  - id: BR7.5
    statement: All command output and file text is shown as plain text.
    category: constraint
    applies_to: DashboardPage frame, result card
    trigger: text shown
    logic: Text is inserted as text, never as HTML or script.
    violation: not applicable
    source: NFR8
  - id: BR7.6
    statement: The layout fits a 1280-pixel-wide window without overlap or cut-off.
    category: constraint
    applies_to: DashboardPage frame
    trigger: page shown
    logic: Content wraps within 1280 pixels; narrower windows scroll.
    violation: not applicable
    source: NFR11
  - id: BR7.7
    statement: The start command prints the address to open.
    category: constraint
    applies_to: LocalServer
    trigger: start-up
    logic: After binding, print http://127.0.0.1:<port>.
    violation: not applicable
    source: FR1.1, NFR5
  - id: BR7.8
    statement: An older Python stops start-up with a message naming the version required.
    category: validation
    applies_to: LocalServer
    trigger: start-up
    logic: IF Python is older than 3.10 THEN print "Python 3.10 or later is required" and stop.
    violation: start-up stops
    source: NFR4
```

## Rules Summary

| Group | Rules | What they protect |
|---|---|---|
| Local only | BR1.1-BR1.4 | Nothing outside this computer, and no other web page, can reach the dashboard; internal calls need the token |
| Running aidlc | BR2.1-BR2.10 | Only listed aidlc commands run, matched on their whole argument list, without a shell, never ones that weaken AI-DLC's checks, with time and size limits |
| Reading files | BR3.1-BR3.4 | Reads stay in the active project and never write; the folder changes only after a successful Run AIDLC |
| Registration | BR4.1-BR4.6 | Feature units plug in without the core naming them; registrations are all-or-nothing; long runs get time to finish |
| Folder switch | BR5.1-BR5.4 | Every tab follows a switch, within 5 seconds, or says it needs a refresh; one switch at a time |
| Errors | BR6.1-BR6.2 | One error shape; no internal details reach the page |
| Page frame | BR7.1-BR7.8 | Start first, themes, keyboard, distinct views, plain text, layout, start-up messages |
