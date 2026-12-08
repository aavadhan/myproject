# Interaction Specification: AI-DLC V2 Dashboard

Upstream inputs: `mockups.md`, `wireframes.md`, `user-flow.md`, `stories.md`, `requirements.md`. Component format follows the design agent's component-spec template. Breakpoints: the dashboard is desktop-first (NFR11); below 1280 px the layout keeps its structure and the page scrolls horizontally where needed.

## Global Behaviour

- **Refresh (FR2.6, US2.5):** every 5 seconds while the page is visible; paused while hidden; a refresh is skipped if the previous one is still running. Footer "Updated hh:mm:ss" changes only on success.
- **Waiting signal (MQ4):** Status tab badge "(N)" and browser title "(N) AI-DLC Dashboard" update on each refresh; N = 0 removes both.
- **Errors:** every error card says what happened in plain words and what to do; raw output is behind "Show raw output" (NFR8: shown as plain text).
- **One run per button:** a running action disables its own button only (FR5.6, FR4.4).

## Tab Bar

| Field | Value |
|---|---|
| Component | TabBar |
| Description | Switches between the seven areas |
| Category | navigation |

| State | Description | Trigger |
|---|---|---|
| default | Start selected on load | page load (MQ1) |
| hover | Label darkens | mouseover |
| focus | 2 px purple focus ring | Tab key |
| selected | Bold label, purple underline | click, Enter, Space |
| badge | "(N)" after Status | N stages waiting |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| tabs | string list | yes | Start, Status, Agents, Doctor, Commands, Harnesses, Questions | Order is fixed (FR11.1) |
| waitingCount | number | no | 0 | Badge on Status |

| Breakpoint | Behaviour |
|---|---|
| < 1280 px | Tabs stay on one row; the bar scrolls horizontally |
| >= 1280 px | Default |

| Requirement | Implementation |
|---|---|
| ARIA role | `tablist`, `tab`, `tabpanel` |
| Keyboard interaction | Tab enters the bar; Left/Right arrows move and select (automatic activation); Home/End jump |
| Label | Visible text; badge read as "Status, 1 waiting" |
| Contrast ratio | WCAG AA (4.5:1 text, 3:1 underline and focus ring) |
| Screen reader | Selected tab announced as "selected" |
| Focus management | Selecting moves focus to the panel heading |

## Result Card

| Field | Value |
|---|---|
| Component | ResultCard |
| Description | Shows the outcome of doctor, a command, or a setup run |
| Category | feedback |

| State | Description | Trigger |
|---|---|---|
| loading | "Running..." line, no mark | run started |
| pass | "[v Pass]" or "[v Finished]" | exit code 0, no problems |
| warning | "[! Warning]" with list | warnings only |
| problem | "[x Problem]" with fix steps | failure, blocked, timed out |
| empty | Not shown | nothing run yet |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| title | string | yes | none | Command or check name |
| outcome | pass, warning, problem | yes | none | Mark shown |
| summary | string | yes | none | Plain-language result |
| rawOutput | string | no | empty | Shown as plain text under the toggle |

| Requirement | Implementation |
|---|---|
| ARIA role | `region` with heading; result line in a `status` live region |
| Keyboard interaction | Tab to "Show raw output" and Copy output |
| Label | Heading = title |
| Contrast ratio | WCAG AA; outcome never by colour alone (word + icon) |
| Screen reader | Announces "<title>: <outcome>, <summary>" when the run ends |
| Focus management | Focus stays on the button that started the run |

## Confirm Dialog

| Field | Value |
|---|---|
| Component | ConfirmDialog |
| Description | Modal confirm before workflow-changing commands, harness setup, approvals (MQ3) |
| Category | feedback |

| State | Description | Trigger |
|---|---|---|
| default | Title, effect text, Cancel and primary button | Run..., Set up..., Approve, Request changes |
| focus | Focus on Cancel first | open |
| disabled | Primary disabled until "What should change?" has text | request-changes variant |
| loading | Primary reads "Working..." | confirmed |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| title | string | yes | none | For example "Run aidlc update?" |
| effect | string | yes | none | What will change |
| confirmLabel | string | yes | "Yes, run it" | Primary button label |
| needsReason | boolean | no | false | Shows "What should change?" |

| Requirement | Implementation |
|---|---|
| ARIA role | `dialog` with `aria-modal="true"`, labelled by its title |
| Keyboard interaction | Tab cycles inside; Escape = Cancel; Enter on a button activates it |
| Label | `aria-labelledby` title, `aria-describedby` effect |
| Contrast ratio | WCAG AA; backdrop does not lower dialog contrast |
| Screen reader | Title and effect read on open |
| Focus management | Focus trapped while open; returns to the opening button on close (AC5.2.2) |

## Command Input

| Field | Value |
|---|---|
| Component | CommandInput |
| Description | Typed `aidlc` command with validation (FR5.3, US5.3) |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | Hint text under the field | page load |
| error | Red border plus message naming the problem; text kept | not `aidlc`, or a blocked character |
| loading | Run disabled, "Running..." | run started |

Validation order: (1) first word must be exactly `aidlc`; (2) none of `&`, `|`, `;`, `<`, `>`, backtick, `$(` may appear; (3) an exact match to a read-only command runs at once, anything else opens the ConfirmDialog.

| Requirement | Implementation |
|---|---|
| ARIA role | `textbox` with visible label "Type an aidlc command" |
| Keyboard interaction | Enter = Run |
| Label | `aria-describedby` hint and error message |
| Screen reader | Error announced when it appears |
| Focus management | Focus stays in the field on error |

## Start Page Card (Greenfield and Brownfield; FR1.4-FR1.14, US1.2-US1.7)

| Field | Value |
|---|---|
| Component | StartCard |
| Description | One card per mode: folder path box, check note, "what to build" box, Run AIDLC, result |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | Empty path, no note, Run AIDLC disabled | page load |
| checking | Note "Checking folder...", Run AIDLC disabled | 300 ms after the last keystroke in the path box |
| ready | Note says "New folder: it will be created", "AI-DLC is already set up here" or "AI-DLC isn't set up here yet"; Run AIDLC enabled | check passed |
| error | Note in problem colour with word and icon, naming the reason and fix; Run AIDLC disabled; typed text kept | check failed (relative path, unsafe character, wrong folder kind, file) |
| blocked | Run AIDLC and Copy disabled, note "Fix the problem in Check your setup first." | last doctor run reported a Problem (FR1.5) |
| loading | Run AIDLC reads "Running..." and is disabled | Run AIDLC pressed |
| result | Steps list, setup command with Copy (when needed), start command with Copy | Run AIDLC finished |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| mode | greenfield \| brownfield | yes | none | Which rules the check applies (FR1.8, FR1.10) |
| path | string | no | empty | Typed or pasted full path (no Browse, RQ7) |
| description | string | no | empty | Text the start command is built from |

Behaviour:

- The start command is built as `/aidlc "<text>"`: line breaks and runs of spaces become one space; `\` and `"` are escaped; text over 500 characters is cut; empty text gives `/aidlc` (FR1.4).
- Copy confirms with "Copied" for 2 seconds, also announced to screen readers.
- The check re-runs whenever the path changes; a reply for an older path is ignored.
- After a successful Run AIDLC, the header path and every tab switch to the chosen folder (FR1.14).

| Requirement | Implementation |
|---|---|
| ARIA role | `region` labelled by the card heading; note is `aria-live="polite"` and linked to the path box with `aria-describedby` |
| Keyboard interaction | Tab through path, description, Run AIDLC, then result buttons; Enter in the path box does nothing |
| Label | Visible labels: "Project folder (type or paste the full path)" and the description label |
| Contrast ratio | WCAG AA; error state never by colour alone |
| Screen reader | Check result and Run AIDLC result announced when they change |
| Focus management | Focus stays on Run AIDLC after it finishes; result follows it in tab order |

## Clarifications from the Earlier Review

- **Tab activation:** automatic: arrow keys move focus and select the tab at once, because panels load from data already held by the page.
- **Request-changes dialog:** title "Request changes to <stage>?", body "What should change?" text box, buttons [Cancel] and [Send request]; [Send request] stays disabled with the hint "Say what should change first" until the box has text.

## Question Walkthrough (FR9, US8)

- One question at a time; radio group of the source options plus "Other" with a text box.
- Previous/Next; Next on the last question opens the end screen in `mockups.md`.
- The built reply uses option numbers in the order shown, for example "Q1: 1, Q2: 2".

## Assumptions & Open Questions

None.
