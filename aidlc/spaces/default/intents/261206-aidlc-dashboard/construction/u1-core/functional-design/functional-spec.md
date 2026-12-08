# Functional Specification: U1 u1-core

Upstream inputs: `unit-of-work.md` (U1), `unit-of-work-story-map.md`, `stories.md`, `requirements.md`, `components.md`, `contract-summary.md`. Data shapes are in `entities.md` and decision logic in `rules.md`; this file is the source of truth for the workflows and state transitions below.

**Stories this Unit implements** (from `stories.md`): US10.1 and US10.2 in full; the core's part of US1.1, US1.7, US4.3, US4.4, US5.3 and US5.4. The other parts of those stories belong to U2 (Start page, "Go to status"), U4 (the Running... button) and U6 (the typed-command box).

## Workflows

### W1 Start-up

1. Check the Python version; below 3.10, print the required version and stop (BR7.8).
2. Record the started folder as the active project folder (BR3.3) and read the AI-DLC version.
3. Make a fresh internal token (BR1.4).
4. Load the core's fixed read-only allow-list and self-check it against BR2.4; a failing entry stops start-up.
5. Bind the page listener and the internal listener to 127.0.0.1 (BR1.1).
6. Start the feature units present; each registers once (W4).
7. Print `http://127.0.0.1:<port>` (BR7.7).

### W2 Page load and the WebSocket channel

1. A request arrives; check Host and Origin (BR1.2, BR1.3). A failure answers 403 NOT_LOCAL.
2. `/` returns the page frame; static files are resolved inside the static folder only (BR3.1).
3. The page opens on Start with the tabs in their fixed order and the active folder and version in the header (BR7.1).
4. The page opens the WebSocket at `/api/v1/ws`; the handshake gets the same Host and Origin checks.
5. The page sends a ping every 20 seconds; no pong within 10 seconds closes the connection, and the page reconnects after 1, 2, 4, then every 5 seconds, then asks for the current state of the open tab.

### W3 A page request

1. The page sends `{ type: request, id, action, params }`.
2. The core finds the registration for `action` (BR4.3). None: reply UNKNOWN_ACTION, and the tab shows an error card (BR7.4).
3. The core calls the unit's internal path with the token and waits up to the action's `timeoutSeconds` (10 by default, up to 130 for actions that run aidlc, BR4.6), then replies `{ type: reply, id, ok, data | error }`.
4. A reply whose `output` is over 1 MB is cut with a note (BR2.10).

### W4 Registration

1. A unit posts its Registration to `/internal/v1/registry/register` with the token.
2. The core checks the prefix, methods and action names (BR4.2), that no action is taken by another unit (BR4.1), that every command it adds to the allow-list passes BR2.4, and that at most one registration declares `switchesFolder` (BR3.3).
3. Accepted whole: its actions, push events, switch hook and commands are recorded; a unit registering again replaces its earlier registration in one step (BR4.5). Rejected: nothing from the request is kept, the unit logs the error by name, and its tab shows UNKNOWN_ACTION.

### W5 Running aidlc (CommandRunner)

1. A unit asks to run with `arguments`, `runKey`, `confirmed` and an optional limit up to 120 seconds.
2. Check, in this order: first argument is aidlc (BR2.1); no blocked characters (BR2.2); the whole argument list matches one allow-list entry, pattern and options (BR2.3); no argument weakens AI-DLC's checks (BR2.4, checked on the actual arguments of every run); a non-read-only entry needs `confirmed` (428 otherwise); no run with the same key is running (BR2.8).
3. Start aidlc from the argument list with no shell, in the active folder (BR2.5, BR2.6).
4. Not found or access denied: outcome unavailable with the fix steps (BR2.9).
5. While it runs, keep at most 10 MB of output, counting anything dropped (BR2.10).
6. Finished: record the exit code and output. Over 120 seconds: stop it, outcome timed-out (BR2.7).
7. The page copy is cut at 1 MB with a note; the kept copy stays readable by runId until the next run with the same key.

### W6 Folder switch

1. After a successful Run AIDLC, U2 calls `/internal/v1/files/switch` with the folder and the LaunchRequest's `requestId`. A failed Run AIDLC never reaches this step (BR5.3).
2. The core checks the caller is the one registration that declared `switchesFolder`, the folder exists (BR3.3), and no switch is in progress (BR5.4).
3. Set projectPath and switchedAt; new runs use the new folder, running ones finish in the old one (BR2.6).
4. Call every registered switch hook at the same time; wait until all return or 5 seconds pass (BR5.1).
5. Push `project.switched` with `refreshNeeded`; the header shows the new folder and the named tabs show "Refresh needed" (BR5.2).
6. Reply to U2 with the SwitchResult.

### W7 Unexpected error

1. An unexpected failure is logged to the server window with a new short error number.
2. The page receives INTERNAL_ERROR "Something went wrong in the dashboard" with the number (BR6.2).

## State Transitions

### CommandRun

```mermaid
stateDiagram-v2
  [*] --> checking
  checking --> refused: BR2.1-BR2.4 or BR2.8 fail
  checking --> needsConfirmation: not read-only and not confirmed
  checking --> running: checks pass
  running --> finished: exit code 0
  running --> failed: non-zero exit code
  running --> timedOut: 120 seconds pass
  checking --> unavailable: aidlc missing or blocked
  refused --> [*]
  needsConfirmation --> [*]
  finished --> [*]
  failed --> [*]
  timedOut --> [*]
  unavailable --> [*]
```

Text fallback: a run starts in checking; it is refused, sent back for confirmation, found unavailable, or started; a started run ends finished, failed or timed out. `needsConfirmation` is not stored: the page asks and sends a new request with `confirmed: true`.

### Active project folder

```mermaid
stateDiagram-v2
  [*] --> startedFolder
  startedFolder --> switching: valid /switch
  switching --> switched: hooks done or 5 s
  switched --> switching: next valid /switch
```

Text fallback: the folder starts as the started folder and moves only through a valid switch, which ends once every hook has answered or 5 seconds have passed.

## Entity Relationships (derived from `entities.md`)

```mermaid
erDiagram
  Registration ||--o{ RegisteredAction : owns
  Registration ||--o{ AllowedCommand : adds
  CommandRun }o--|| AllowedCommand : matches
  CommandRun }o--|| ProjectInfo : "runs in"
  SwitchResult }o--o{ Registration : "needs refresh"
```

Text fallback: a registration owns its actions and may add allow-list commands; every run matches one allow-list entry and runs in the project folder current when it starts; a switch result names the registrations whose tabs need a refresh.

## Rules Summary (derived from `rules.md`)

| Group | Rules |
|---|---|
| Local only | BR1.1-BR1.4 |
| Running aidlc | BR2.1-BR2.10 |
| Reading files | BR3.1-BR3.4 |
| Registration | BR4.1-BR4.6 |
| Folder switch | BR5.1-BR5.4 |
| Errors | BR6.1-BR6.2 |
| Page frame | BR7.1-BR7.8 |

## Assumptions & Open Questions

- FQ1 (allow-list) narrows AC5.3.4, as the person chose: a typed aidlc command that matches a non-read-only allow-list entry opens the confirm dialog, as AC5.3.4 says; a typed command that matches no entry is refused with "This aidlc command isn't available from the dashboard" and never reaches the dialog. U6 registers its workflow commands so they can be typed. This is to be confirmed at the gate.
- Additive changes to the Contract Design contracts, allowed under its ownership rules: C9 Registration gains `commands`, `switchesFolder` and per-action `timeoutSeconds`; C1 `project.switched` data gains `refreshNeeded`; C2 gains an output read by runId; new error code SWITCH_NOT_ALLOWED. The C3 `/switch` field is `requestId`, as the contract names it.
- The exact AI-DLC arguments that give JSON for status and doctor (Contract Design open question C2) are settled in U3 and U4.
