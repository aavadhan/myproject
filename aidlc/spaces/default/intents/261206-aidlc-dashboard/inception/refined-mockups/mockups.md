# Refined Mockups: AI-DLC V2 Dashboard (mid fidelity)

Upstream inputs: `wireframes.md` and `user-flow.md` (Rough Mockups), `stories.md` (User Stories), `requirements.md` (Requirements Analysis), `team-practices.md` (Practices Discovery). MQ numbers refer to `refined-mockups-questions.md`. Story IDs (USx.y) and requirement IDs (FRx.y, NFRx) are from `stories.md` and `requirements.md`.

## Decisions Carried In

- Tabs across the top; the dashboard always opens on Start (MQ1, accepted trade-off for returning users: "Go to status" is one click away and the Status tab badge shows waiting gates).
- Neutral greys with a purple accent, light and dark themes following the computer's setting (MQ2, NFR10). Tokens are in `design-system-mapping.md`.
- Confirm steps are modal dialogs (MQ3).
- A waiting gate shows as a count badge on the Status tab and in the browser tab title, for example "(1) AI-DLC Dashboard" (MQ4).
- Result cards with Pass, Warning or Problem marks (word + icon), plus "Show raw output".
- Laid out for 1280 px and wider; narrower windows scroll (NFR11).

Fixes from the rough-mockup review: harness rows now use one status vocabulary (rough R-02); the Questions tab has a defined end screen (rough R-01); progress counts approved stages only (rough R-06); the doctor Problem and Warning effect on Step 3 is drawn (rough R-04, FR1.5).

## Shared Frame (FR11.1, US1.1)

```
+------------------------------------------------------------------------------------+
| [AI-DLC] AI-DLC Dashboard     C:\AI-DLC-V2-06-DEC                  AI-DLC 2.11.5   |
+------------------------------------------------------------------------------------+
|  Start | Status (1) | Agents | Doctor | Commands | Harnesses | Questions           |
|  =====                                                                             |
+------------------------------------------------------------------------------------+
|                                                                                    |
|   (tab content)                                                                    |
|                                                                                    |
+------------------------------------------------------------------------------------+
| Updated 10:42:05   [Refresh]                         Runs on this computer only   |
+------------------------------------------------------------------------------------+
```

- Selected tab: purple underline and bold label. "(1)" is the waiting-gate badge (MQ4).
- Browser tab title: "AI-DLC Dashboard", or "(N) AI-DLC Dashboard" while N stages wait.

## 1. Start page (US1.1-US1.7, FR1.1-FR1.14, NFR14)

The Start page replaces the earlier Start tab: a doctor strip, then a Greenfield card and a Brownfield card side by side (stacked below 1024 px).

Populated, doctor passed, both folders checked:

```
 Start AI-DLC                                                     [Go to status ->]
 Choose Greenfield for a new project or Brownfield for existing code.

 +- Check your setup -------------------------------------------------------------+
 | [v Pass] No problems found. Checked 10:40.                       [Run doctor]  |
 +--------------------------------------------------------------------------------+

 +- Greenfield ---------------------------------+ +- Brownfield --------------------------------+
 | A new project in a new or empty folder.       | | Existing code in a folder that has files.   |
 |                                               | |                                             |
 | Project folder (type or paste the full path)  | | Project folder (type or paste the full path)|
 | [C:\Projects\new-app__________________]       | | [C:\Projects\shop-api_________________]     |
 | New folder: it will be created.               | | [! ] AI-DLC isn't set up here yet.          |
 |                                               | |                                             |
 | What do you want to build?                    | | What do you want to change or add?          |
 | [Build a REST API for inventory______]        | | [Add pagination to /users_____________]     |
 |                                               | |                                             |
 | [Run AIDLC]                                   | | [Run AIDLC]                                 |
 +-----------------------------------------------+ +---------------------------------------------+
```

Run AIDLC result (inside the card, US1.6), when AI-DLC isn't set up in the folder:

```
 [v Done] Kiro IDE is opening on C:\Projects\shop-api
  1. AI-DLC isn't set up in this folder yet.
  2. Opened Kiro IDE on this folder.
  3. In the Kiro chat panel, pick the "aidlc" agent, paste the start command, and press Enter.

 [! ] First, set up AI-DLC (run once in a terminal in that folder):
 +----------------------------------------------------+
 | aidlc config --harness kiro                        |
 +----------------------------------------------------+   [Copy setup command]
 Then paste this into the Kiro chat:
 +----------------------------------------------------+
 | /aidlc "Add pagination to /users"                  |
 +----------------------------------------------------+   [Copy start command]
```

States:

| State | What shows | Story |
|---|---|---|
| Empty path | No note; Run AIDLC disabled | AC1.2.4 |
| Checking | Note "Checking folder..."; Run AIDLC disabled until the check returns | AC1.2.1 |
| Not a full path | `[x ]` "The folder path must be a full path, for example C:\Projects\my-app." | AC1.2.4 |
| Unsafe character | `[x ]` "The folder path contains '&', which can't be used safely." | AC1.2.5 |
| Greenfield folder has files | `[x ]` "...already has files. ... use Brownfield for existing code." | AC1.2.3 |
| Brownfield folder missing or empty | `[x ]` "...doesn't exist" or "...is empty. ... use Greenfield" | AC1.5.2, AC1.5.3 |
| Path is a file | `[x ]` "... is a file, not a folder." | AC1.5.4 |
| Doctor Problem | Strip shows `[x Problem]` with [See details on Doctor]; both Run AIDLC and Copy disabled, note "Fix the problem in Check your setup first." | AC1.3.2 |
| Doctor Warnings only | Strip shows `[! Warning]` with the list; buttons stay enabled | AC1.3.3 |
| Kiro IDE missing or blocked | `[x Problem] Kiro IDE could not be opened.` with the fix; start command still shown with Copy | AC1.6.3 |
| Folder can't be created | `[x Problem] Couldn't create C:\...` with the fix; Kiro not opened | AC1.2.6 |
| After success | Header path changes to the chosen folder; every tab shows it | AC1.7.1 |

Every mark is a word plus an icon, never colour alone.

## 2. Status (US2.1-US2.5, US9.1-US9.2, FR2, FR10)

```
 Workflow status
 Work: 261206-aidlc-dashboard     Plan: mvp     7 of 19 stages done
 Phase: Inception     Stage: Refined Mockups     Lead: Designer

 +- Waiting for you ------------------------------------------------------------+
 | [! Waiting] Refined Mockups is ready for your review.                         |
 | Files: mockups.md, interaction-spec.md, design-system-mapping.md, ...         |
 | Answer in your harness chat.                              [Copy reply: "1"]  |
 +------------------------------------------------------------------------------+

 Stages
  [v Done]        Intent Capture & Framing
  [v Done]        Feasibility & Constraints
  ...
  [! Waiting]     Refined Mockups          waiting for your approval
  [> Next]        Domain Design
  [- Skipped]     Market Research
```

- Progress rule (FR2.1): "N of M stages done", N = approved stages, M = stages in the plan; a waiting stage is not counted as done.
- After a "go" from the approval test (US9.1): the box gains [Approve] (purple, primary) and [Request changes] (secondary). After a "no-go": only the chat instruction and Copy reply.
- Refresh failed (AC2.5.3): a banner above the stages: "[! Warning] Couldn't refresh at 10:43:10: <reason>. Showing data from 10:42:05."
- Empty (AC2.4.1): "Nothing started yet. [Start your first task]".

## 3. Agents (US3.1-US3.4, FR3)

```
 Agents (14)                                           Filter [arch_________]

 +----------------------+  +----------------------+
 | Architect            |  | Architecture reviewer|
 | Domain design,       |  | Reviews technical    |
 | contracts, NFRs      |  | design artifacts     |
 |                      |  | [Review only]        |
 +----------------------+  +----------------------+
```

- "Working now" tag (purple outline + word) on the agent leading the current stage (AC3.2.1).
- Unreadable file: card shows "[x Could not read] aidlc-<name>.md" (AC3.4.1).
- No match: "No agent matches 'xyz'" (AC3.3.2).

## 4. Doctor (US4.1-US4.4, FR4)

```
 Doctor                                   [Run doctor]          Last run 10:40
 Summary: 0 problems, 1 warning

 v [! Warning]  Framework integrity       1 warning
      - <warning text>
 > [v Pass]     Machine                   13 checks
 > [v Pass]     Project (.kiro, Kiro)     42 checks

 [ ] Show raw output
```

- Running: button reads "Running..." and is disabled; a progress line "Checking your setup..." (AC4.4.1).
- Blocked: "[x Problem] AI-DLC could not run on this computer." followed by three numbered fix steps (AC4.3.1).

## 5. Commands (US5.1-US5.4, FR5)

```
 Commands

 Check and status (read-only)
  aidlc doctor     Checks your AI-DLC setup                    [Run] [Copy]
  aidlc status     Shows where the work is                     [Run] [Copy]
  aidlc version    Shows the installed AI-DLC version          [Run] [Copy]

 Changes the workflow (asks you to confirm)
  aidlc update     Updates AI-DLC to the latest release       [Run...] [Copy]

 Type an aidlc command
  [aidlc ______________________________________]                [Run]
  Only aidlc commands. Characters & | ; < > ` $( are not allowed.

 Output: aidlc version                            [v Finished]  [Copy output]
 +----------------------------------------------------------------------------+
 | 2.11.5                                                                     |
 +----------------------------------------------------------------------------+
 [ ] Show raw output
```

- Rejected input (AC5.3.1, AC5.3.2): red-bordered field, message under it, text kept.
- Time-out (AC5.4.1): "[x Problem] Stopped after 120 seconds."

## 6. Harnesses (US7.1-US7.2, FR7, FR8)

One status vocabulary: **Set up** or **Not set up**; **In use** marks the project's current harness.

```
 Harnesses
 Harness        Status          Notes                             Action
 Kiro IDE       [v Set up]      In use                            [Refresh setup...]
 Kiro CLI       [v Set up]      Start with: kiro-cli --v3         [Refresh setup...]
 Claude Code    [! Warning]     Set up on an older release        [Refresh setup...]
 Codex CLI      [- Not set up]                                    [Set up...]
```

(The Claude Code row shows the older-release Warning state, AC7.1.2.)

## 7. Questions (US8.1-US8.2, FR9)

Question view:

```
 Questions: Refined Mockups                                  Question 2 of 4
 [Designer] What visual style should the dashboard use?
  ( ) Neutral greys with one blue accent colour for actions
  (o) Neutral greys with a purple accent, close to Kiro's look
  ( ) Not yet defined; pick a neutral, high-contrast style
  ( ) Other: [________________________]
 [< Previous]                                                   [Next >]
```

End screen (until the approval test reports "go", answers are not saved by the dashboard; AC8.2.2):

```
 Your answers
  - Q1: 1  Always open on Start
  - Q2: 2  Neutral greys with a purple accent
  - Q3: 1  A dialog over the page
  - Q4: 2  Badge plus browser tab title
 Reply to paste into the chat:  Q1: 1, Q2: 2, Q3: 1, Q4: 2       [Copy reply]
```

## Confirm Dialog (all confirm steps)

```
        +------------------------------------------------+
        | Run aidlc update?                              |
        | This updates AI-DLC to the latest release.     |
        | Project files may change.                      |
        |                                                |
        |                    [Cancel]   [Yes, run it]    |
        +------------------------------------------------+
```

Approve variant: title "Approve Refined Mockups?", body "This moves the work to Domain Design.", buttons [Cancel] [Yes, approve]. Request-changes variant adds a required "What should change?" text box.

## Other States (from the earlier review)

| Screen | State | What shows |
|---|---|---|
| Agents | No agent files | `[x Problem] AI-DLC agents not found in this project.` (AC3.4.2) |
| Questions | None waiting | "No questions waiting." (AC8.1.2) |
| Commands | Non-zero exit | Card header `[x Failed with code 2]` (AC5.1.3) |
| Questions | "Other" answer | Reply uses the typed words in quotes, for example `Q1: Other "keep Browse"` |
| Status | Copy reply | Copies the approve option's number shown in the harness chat (for example "1"), with a tooltip saying so |
| Every tab | Dark theme | Same layout with the dark tokens in `design-system-mapping.md` (AC10.1.2) |

## Assumptions & Open Questions

- [assumption] The exact list of commands in "Changes the workflow" is finalised in functional design; `aidlc update` is shown as an example.
- [assumption] The Start page's Run doctor strip and the Harnesses tab's setup actions depend on how AI-DLC permits the dashboard to run its commands; Functional Design confirms this.
- [assumption] Agent descriptions are shortened to three lines with "More" when long, as in `wireframes.md`.
