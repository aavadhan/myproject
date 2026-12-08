# Wireframes: AI-DLC V2 Dashboard (low fidelity)

Upstream inputs: `intent-statement.md`, `scope-document.md`, `intent-backlog.md`. RQ numbers refer to `rough-mockups-questions.md`. PU numbers are the proto-units in `intent-backlog.md`.

## Design Decisions

- **Layout:** tabs across the top, one per area (RQ1).
- **First screen:** the Start tab, with a "Go to status" link (RQ2).
- **Results:** readable cards marked Pass, Warning or Problem, with a "Show raw output" toggle (RQ3).
- **Look:** light and dark themes following the computer's setting (RQ4).
- **Screen size:** desktop or laptop browser window (RQ5).
- **Accessibility:** WCAG 2.1 AA (RQ6). Status is never shown by colour alone: every mark also has a word and an icon.

## Information Architecture

```
AI-DLC Dashboard
+-- Start            (PU-01)  first screen
+-- Status           (PU-03)  workflow status; waiting gates; approvals (PU-10, only after "go")
+-- Agents           (PU-04)
+-- Doctor           (PU-05)
+-- Commands         (PU-06)
+-- Harnesses        (PU-07 status, PU-08 setup/switch)
+-- Questions        (PU-09)  question walkthrough
```

The dashboard-approval test (PU-02) has no screen of its own; it decides whether the approval buttons on the Status tab exist.

## Shared Frame (every screen)

```
+--------------------------------------------------------------------------+
| AI-DLC Dashboard        Project: C:\AI-DLC-V2-06-DEC     AI-DLC 2.11.5    |  <- header
+--------------------------------------------------------------------------+
| [Start] [Status] [Agents] [Doctor] [Commands] [Harnesses] [Questions]     |  <- tabs (nav)
+--------------------------------------------------------------------------+
|                                                                          |
|                         (tab content: main)                              |
|                                                                          |
+--------------------------------------------------------------------------+
| Last refreshed 10:42   [Refresh]            Runs on this computer only   |  <- footer
+--------------------------------------------------------------------------+
```

Accessibility: header, nav and footer landmarks; tabs follow the tab pattern (arrow keys move between tabs, Enter opens); skip link to main content.

## 1. Start (PU-01)

```
+--------------------------------------------------------------------------+
| h1  Start your first AI-DLC task                     [Go to status ->]   |
|                                                                          |
|  Step 1  Open your harness                                               |
|          Harness for this project: Kiro IDE                              |
|          In the chat panel, pick the "aidlc" agent.                      |
|                                                                          |
|  Step 2  Check your setup                        [Run doctor]            |
|          Result: (Pass / Warning / Problem card appears here)            |
|                                                                          |
|  Step 3  Describe what to build                                          |
|          What do you want to build? [_____________________________]      |
|          Command:  /aidlc "Build a REST API for inventory management"    |
|                                                   [Copy command]         |
|          Paste it into the harness chat and press Enter.                 |
|                                                                          |
|  Step 4  Answer the questions and approve each stage in the chat.        |
+--------------------------------------------------------------------------+
```

- **Empty:** no harness set up yet: Step 1 says so and links to the Harnesses tab.
- **Loading:** Step 2 shows "Checking..." while doctor runs.
- **Error:** doctor cannot run (for example "Access is denied"): a Problem card with plain fix steps and a link to the Doctor tab.
- **Partial:** an empty description: the Copy button stays disabled with "Type what you want to build first".

Accessibility: h1 title, steps as h2; main landmark; keyboard entry point is the description field.

## 2. Status (PU-03, approvals PU-10)

```
+--------------------------------------------------------------------------+
| h1  Workflow status                                                      |
|                                                                          |
|  Work: 261206-aidlc-dashboard        Plan: mvp      Progress: 4 of 19    |
|  Phase: Ideation        Stage: Rough Mockups       Agent: Designer       |
|                                                                          |
|  +-- Stages ----------------------------------------------------------+  |
|  | [Done]    Intent Capture & Framing                                  |  |
|  | [Done]    Feasibility & Constraints                                 |  |
|  | [Done]    Scope Definition                                          |  |
|  | [Waiting] Rough Mockups        waiting for your approval            |  |
|  | [Next]    Practices Discovery                                       |  |
|  | ...                                                                 |  |
|  +---------------------------------------------------------------------+  |
|                                                                          |
|  +-- Waiting for you ------------------------------------------------+  |
|  | Rough Mockups is ready for review.  Files: wireframes.md, ...     |  |
|  | [Approve]  [Request changes]   (only after a "go"; else:)          |  |
|  | Answer this in your harness chat.               [Copy reply]       |  |
|  +---------------------------------------------------------------------+  |
+--------------------------------------------------------------------------+
```

Confirm step for approvals (only when PU-10 is built):

```
+-------------------------------------------------+
| h2  Approve Rough Mockups?                      |
|  This moves the work to Practices Discovery.    |
|  [Cancel]                        [Yes, approve] |
+-------------------------------------------------+
```

- **Empty:** no AI-DLC work in this project yet: "Nothing started yet" with a link to Start.
- **Loading:** stage list shows placeholder rows.
- **Error:** status cannot be read: Problem card with the reason and a "Show raw output" toggle.
- **Partial:** many stages (up to 30+): list scrolls; the current stage stays highlighted with a word, not only colour.

Accessibility: h1 title, sections as h2; the confirm dialog traps focus and returns it to the button; keyboard entry point is the "Waiting for you" section.

## 3. Agents (PU-04)

```
+--------------------------------------------------------------------------+
| h1  Agents (14)                                 Filter: [__________]     |
|                                                                          |
|  +------------------+  +------------------+  +------------------+        |
|  | Product          |  | Architect        |  | Designer         |        |
|  | Requirements,    |  | Design, contracts|  | Wireframes,      |        |
|  | stories, scope   |  | NFRs, units      |  | accessibility    |        |
|  | [Working now]    |  |                  |  |                  |        |
|  +------------------+  +------------------+  +------------------+        |
|  ... (one card per agent; reviewers marked "Review only")                |
+--------------------------------------------------------------------------+
```

- **Empty:** no agents found: Problem card "AI-DLC agents not found in this project".
- **Loading:** card placeholders.
- **Error:** a file cannot be read: that card shows "Could not read" instead of hiding.
- **Partial:** long descriptions are cut to three lines with "More".

Accessibility: h1 title, each card title h2; cards are a list; keyboard entry point is the filter field.

## 4. Doctor (PU-05)

```
+--------------------------------------------------------------------------+
| h1  Doctor                                [Run doctor]   Last run 10:40  |
|                                                                          |
|  Summary:  0 problems, 1 warning                                         |
|                                                                          |
|  Machine                     [Pass]    13 checks                         |
|  Project (.kiro, Kiro)       [Pass]    42 checks                         |
|  Framework integrity         [Warning] 1 warning              [Details]  |
|                                                                          |
|  [ ] Show raw output                                                     |
+--------------------------------------------------------------------------+
```

- **Empty:** never run: "Run doctor to check your setup".
- **Loading:** "Running doctor..." with the button disabled.
- **Error:** doctor cannot run: Problem card with fix steps (for example allow `aidlc.exe` in the sandbox or security software).
- **Partial:** many checks: groups collapsed, problems and warnings expanded first.

Accessibility: h1 title, groups as h2; results announced to screen readers when the run finishes; keyboard entry point is the Run doctor button.

## 5. Commands (PU-06)

```
+--------------------------------------------------------------------------+
| h1  Commands                                     Search: [__________]    |
|                                                                          |
|  Check and status (read-only)                                            |
|   aidlc --doctor     Checks your AI-DLC setup          [Run] [Copy]      |
|   aidlc --status     Shows where the work is           [Run] [Copy]      |
|   aidlc --version    Shows the AI-DLC version          [Run] [Copy]      |
|                                                                          |
|  Changes the workflow (asks to confirm)                                  |
|   aidlc update       Updates AI-DLC                    [Run...] [Copy]   |
|   ...                                                                    |
|                                                                          |
|  Output                                                                  |
|  +---------------------------------------------------------------------+ |
|  | (result card, with Show raw output toggle)                          | |
|  +---------------------------------------------------------------------+ |
+--------------------------------------------------------------------------+
```

- **Empty:** no search match: "No command matches 'xyz'".
- **Loading:** the row's Run button shows "Running..."; other rows stay usable.
- **Error:** command fails or is blocked: Problem card with the exit code in words and the fix.
- **Partial:** long output: scrolls inside the output box; Copy output button.

Accessibility: h1 title, groups as h2; each Run button names its command for screen readers; keyboard entry point is the search field.

## 6. Harnesses (PU-07, PU-08)

```
+--------------------------------------------------------------------------+
| h1  Harnesses                                                            |
|                                                                          |
|  Kiro IDE       [Set up]      in use                                     |
|  Kiro CLI       [Set up]      start with: kiro-cli --v3                  |
|  Claude Code    [Not set up]                           [Set up...]       |
|  Codex CLI      [Not set up]                           [Set up...]       |
|  ...                                                                     |
+--------------------------------------------------------------------------+
```

- **Empty:** none set up: "No harness set up yet" with Set up buttons.
- **Loading:** rows show "Checking...".
- **Error:** setup fails: Problem card with the command's message and the raw output toggle.
- **Partial:** a harness on an older AI-DLC release: Warning mark with "Refresh setup".

Accessibility: h1 title; harness list as a table with header row; keyboard entry point is the first row's action button.

## 7. Questions (PU-09)

```
+--------------------------------------------------------------------------+
| h1  Questions: Rough Mockups                          Question 2 of 6    |
|                                                                          |
|  h2  [Designer] What should a user see first?                            |
|       ( ) The start screen for newcomers, with a way to jump to status   |
|       ( ) Workflow status, with the start screen one click away          |
|       ( ) Start screen when no work exists yet, status otherwise         |
|       ( ) Not yet defined                                                |
|       ( ) Other: [______________________]                                |
|                                                                          |
|  [< Previous]                                         [Next >]           |
+--------------------------------------------------------------------------+
```

- **Empty:** no open questions: "No questions waiting".
- **Loading:** question placeholder.
- **Error:** the questions file cannot be read: Problem card.
- **Partial:** an answer already given shows as selected.

Accessibility: h1 title, question as h2; options are a radio group; keyboard entry point is the first option.

## Assumptions & Open Questions

- [assumption] The commands listed in the Commands tab and the harness list in the Harnesses tab are examples; the full lists come from later stages.
- [assumption] Whether answers chosen in the Questions tab are saved by the dashboard, or copied into the chat, depends on the dashboard-approval test (PU-02), since the same human checks may apply.
