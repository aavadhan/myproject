# Entities: U1 u1-core

Upstream inputs: `components.md` (CommandRunner, ProjectReader, LocalServer, DashboardPage), `contract-summary.md` (C1, C2, C3, C9, Shared Schemas), `requirements.md`, `unit-of-work.md` (U1). FQ numbers refer to `functional-design-questions.md`.

```yaml
entities:
  - name: CommandRun
    owner: CommandRunner
    description: One run of the aidlc program, started from an argument list with no shell.
    attributes:
      - { name: runId, type: identifier, required: true, unique: true }
      - { name: runKey, type: text, required: true, description: duplicate-run key; one run per key at a time (FR5.6) }
      - { name: arguments, type: list of text, required: true, constraints: [first item is "aidlc", on the allow-list (BR2.3)] }
      - { name: workingFolder, type: folder path, required: true, description: the active project folder when the run started (BR2.6) }
      - { name: confirmed, type: boolean, required: true, default: false }
      - { name: startedAt, type: timestamp, required: true }
      - { name: finishedAt, type: timestamp, required: false }
      - { name: exitCode, type: integer, required: false }
      - { name: output, type: text, required: false, max: 1 MB sent to the page (BR2.10) }
      - { name: outputTrimmedBy, type: integer, required: false, description: bytes left out of the 1 MB page copy }
      - { name: outputDroppedBy, type: integer, required: false, description: bytes dropped beyond the 10 MB the server keeps (BR2.10) }
      - { name: outcome, type: enum, allowed: [running, finished, failed, timed-out, unavailable], required: true, default: running }
    constraints:
      - At most one CommandRun with outcome running per runKey (BR2.8).

  - name: AllowedCommand
    owner: CommandRunner
    description: One entry on the allow-list of aidlc sub-commands the core may run (FQ1).
    attributes:
      - { name: pattern, type: list of text, required: true, unique: true, description: leading arguments after "aidlc", matched exactly, for example [status] or [doctor] }
      - { name: allowedOptions, type: list of text, required: true, default: [], description: 'the only options that may follow the pattern, for example [--json]; anything else makes the whole run unmatched (BR2.3)' }
      - { name: valueSlots, type: list of text, required: false, default: [], description: 'named positions that take one value with a stated form, for example a stage slug matching ^[a-z][a-z0-9-]*$' }
      - { name: readOnly, type: boolean, required: true, description: true runs without confirmation; false needs confirmed=true }
      - { name: registeredBy, type: text, required: true, description: '"core" for the fixed read-only set, or the unit name that registered it' }
    constraints:
      - The core's fixed read-only set is status, doctor, version and --help (with or without --json).
      - No entry may contain an argument that sets a bypass switch, lowers Guard Policy, or turns a check, review or sensor off (BR2.4).

  - name: ProjectInfo
    owner: ProjectReader
    description: The project folder every part reads from.
    attributes:
      - { name: projectPath, type: folder path, required: true }
      - { name: startedFolder, type: folder path, required: true, description: the folder the dashboard was started in }
      - { name: aidlcVersion, type: text, required: false }
      - { name: switchedAt, type: timestamp, required: false }
      - { name: requestId, type: identifier, required: false, description: the LaunchRequest named by the last /switch (Contract Design C3) }
      - { name: switching, type: boolean, required: true, default: false, description: true while a switch is calling its hooks (BR5.4) }

  - name: Registration
    owner: LocalServer
    description: What one feature unit provides, registered once at start-up (C9).
    attributes:
      - { name: unit, type: text, required: true, unique: true, description: unit directory name, for example u3-status }
      - { name: pathPrefix, type: text, required: true, constraints: [starts with /internal/v1/] }
      - { name: actions, type: list of RegisteredAction, required: true }
      - { name: pushEvents, type: list of text, required: false }
      - { name: onSwitch, type: text, required: false, description: path under pathPrefix called on a folder switch }
      - { name: commands, type: list of AllowedCommand, required: false, description: workflow commands this unit needs on the allow-list }
      - { name: switchesFolder, type: boolean, required: true, default: false, constraints: [true for at most one registration], description: may call /switch (BR3.3) }

  - name: RegisteredAction
    owner: LocalServer
    description: One page action and where it is routed.
    attributes:
      - { name: action, type: text, required: true, unique: true, constraints: [form "<area>.<verb>", for example status.get] }
      - { name: method, type: enum, allowed: [GET, POST], required: true }
      - { name: path, type: text, required: true }
      - { name: needsConfirmation, type: boolean, required: true, default: false }
      - { name: timeoutSeconds, type: integer, required: true, default: 10, min: 1, max: 130, description: how long the core waits for the unit (BR4.6) }

  - name: PageConnection
    owner: LocalServer
    description: One open WebSocket connection from a dashboard page (C1).
    attributes:
      - { name: connectionId, type: identifier, required: true, unique: true }
      - { name: openedAt, type: timestamp, required: true }
      - { name: lastPongAt, type: timestamp, required: true }

  - name: SwitchResult
    owner: LocalServer
    description: The outcome of telling every part about a folder switch (FQ3).
    attributes:
      - { name: projectPath, type: folder path, required: true }
      - { name: switchedAt, type: timestamp, required: true }
      - { name: refreshNeeded, type: list of text, required: true, default: [], description: units whose switch hook failed or ran out of time }

  - name: ErrorReply
    owner: LocalServer
    description: The one error shape (Contract Design Shared Schemas).
    attributes:
      - { name: code, type: enum, required: true, description: one of the Contract Design error codes }
      - { name: message, type: text, required: true }
      - { name: fix, type: text, required: true }
      - { name: errorNumber, type: text, required: false, description: short number shown with INTERNAL_ERROR; the full error is logged under it (FQ4) }

relationships:
  - { from: Registration, to: RegisteredAction, cardinality: one-to-many, direction: Registration owns its actions }
  - { from: Registration, to: AllowedCommand, cardinality: one-to-many, direction: Registration adds commands to the allow-list }
  - { from: CommandRun, to: AllowedCommand, cardinality: many-to-one, direction: each run matches one allow-list entry }
  - { from: CommandRun, to: ProjectInfo, cardinality: many-to-one, direction: a run uses the projectPath current when it starts }
  - { from: SwitchResult, to: Registration, cardinality: many-to-many, direction: a switch result names registrations needing refresh }
```

## Summary

The core owns four kinds of data. **CommandRun** and **AllowedCommand** belong to the command runner: every run must match an allow-list entry, and read-only entries run without confirmation. **ProjectInfo** is the one active project folder every part reads. **Registration**, **RegisteredAction**, **PageConnection** and **SwitchResult** belong to the local server: feature units register their actions, push events, switch hook and any workflow commands they need, and the server routes page requests and pushes to them without naming any unit itself. **ErrorReply** is the one error shape used everywhere.
