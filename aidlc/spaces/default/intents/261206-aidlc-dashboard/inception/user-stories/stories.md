# User Stories: AI-DLC V2 Dashboard

Upstream inputs: `requirements.md` (FR and NFR IDs), `team-practices.md` (test-driven, so each acceptance criterion is a test to write first), `personas.md` (P1 Nadia newcomer, P2 Omar experienced developer, P3 Grace workshop facilitator).

Grouping: one group per tab plus approvals and the shared frame; each story is tagged with its workflow step (onboard, see, check, act, extend, decide). Priority: only Start (US1) and Status (US2) stories are Must Have; all others are Should Have (`user-stories-questions.md` UQ4).

## US1 Start page (Greenfield and Brownfield)

### US1.1 Open the dashboard on the Start page
- **Story:** As Nadia (P1), I want the dashboard to start with one command and open on the Start page, so that I know where to begin.
- **Priority:** Must Have. **Step:** onboard. **Traces:** FR1.1, FR11.1, NFR5.
- **AC1.1.1** Given I run the dashboard's start command in the project folder, When it starts, Then it prints the local address to open.
- **AC1.1.2** Given I open that address, When the page loads, Then the Start page is selected, shows a Greenfield option and a Brownfield option, the tabs read Start, Status, Agents, Doctor, Commands, Harnesses, Questions in that order, and the header shows the project folder path and AI-DLC version.
- **AC1.1.3** Given I am on the Start page, When I choose "Go to status", Then the Status tab opens.

### US1.2 Start a new project in a new or empty folder (Greenfield)
- **Story:** As Nadia (P1), I want to type or paste a folder for a new project and have the dashboard check it, so that I start in the right place.
- **Priority:** Must Have. **Step:** onboard. **Traces:** FR1.7, FR1.8, FR1.9, FR1.11.
- **AC1.2.1** Given I type `C:\Projects\new-app` in the Greenfield folder box and that folder doesn't exist, When the check finishes, Then the note says it will be created and Run AIDLC is enabled.
- **AC1.2.2** Given the Greenfield folder exists and holds only `.kiro` and `aidlc`, When the check finishes, Then it counts as empty, the note says AI-DLC is already set up, and Run AIDLC is enabled.
- **AC1.2.3** Given the Greenfield folder already has other files, When the check finishes, Then Run AIDLC stays disabled and the note suggests Brownfield.
- **AC1.2.4** Given I type `projects\app` (not a full path), When the check finishes, Then Run AIDLC stays disabled and the note asks for a full path.
- **AC1.2.5** Given I type a path containing `&`, When the check finishes, Then Run AIDLC stays disabled and the note names `&`.
- **AC1.2.6** Given a Greenfield folder that doesn't exist, When I press Run AIDLC, Then the folder is created; Given it can't be created, Then a Problem card says why and Kiro IDE is not opened.

### US1.3 Check my setup before starting
- **Story:** As Nadia (P1), I want to check my setup from the Start page, so that I don't start a task on a broken install.
- **Priority:** Must Have. **Step:** onboard. **Traces:** FR1.3, FR1.5.
- **AC1.3.1** Given I press Run doctor on the Start page, When the check finishes, Then a Pass, Warning or Problem card shows the overall result.
- **AC1.3.2** Given the last check reported a Problem, When I view either option, Then Run AIDLC and Copy command are disabled and a note names the problem and links to the Doctor tab.
- **AC1.3.3** Given the last check reported only Warnings, When I view either option, Then Run AIDLC and Copy command are enabled and a note lists the warnings.

### US1.4 Build and copy my first command
- **Story:** As Nadia (P1), I want to type what I want to build and copy a ready-made `/aidlc` command, so that I don't have to learn the syntax.
- **Priority:** Must Have. **Step:** onboard. **Traces:** FR1.4.
- **AC1.4.1** Given I type "Build a REST API for inventory management", When the command is built, Then it is `/aidlc "Build a REST API for inventory management"` and Copy command puts exactly that text on the clipboard.
- **AC1.4.2** Given the field is empty or only spaces, When the command is built, Then it is the bare `/aidlc`.
- **AC1.4.3** Given my text contains a double quote or a backslash, When the command is built, Then each is escaped so the copied text is one valid `/aidlc "..."` request.
- **AC1.4.4** Given my text has line breaks, When the command is built, Then they become single spaces; Given it is longer than 500 characters, Then it is cut to 500.

### US1.5 Work on existing code (Brownfield)
- **Story:** As Omar (P2), I want to point AI-DLC at a folder that already has code, so that it starts by understanding my project.
- **Priority:** Must Have. **Step:** onboard. **Traces:** FR1.7, FR1.10, FR1.11.
- **AC1.5.1** Given I type a folder that has project files in the Brownfield box, When the check finishes, Then Run AIDLC is enabled and the note says whether AI-DLC is set up there.
- **AC1.5.2** Given the Brownfield folder doesn't exist, When the check finishes, Then Run AIDLC stays disabled and the note says it must exist.
- **AC1.5.3** Given the Brownfield folder is empty, When the check finishes, Then Run AIDLC stays disabled and the note suggests Greenfield.
- **AC1.5.4** Given the path is a file, When the check finishes, Then Run AIDLC stays disabled and the note says it is a file, not a folder.

### US1.6 Run AIDLC opens Kiro IDE ready to start
- **Story:** As Nadia (P1), I want one button that opens Kiro IDE on my folder and hands me the start command, so that I go straight into AI-DLC.
- **Priority:** Must Have. **Step:** onboard. **Traces:** FR1.2, FR1.6, FR1.12, FR1.13, NFR14.
- **AC1.6.1** Given a checked folder, When I press Run AIDLC, Then Kiro IDE opens on that folder and the result shows the start command with Copy command, plus steps: pick the `aidlc` agent in the chat panel, paste, press Enter, then answer and approve each stage there.
- **AC1.6.2** Given AI-DLC isn't set up in the folder, When Run AIDLC finishes, Then the result shows `aidlc config --harness kiro` with Copy and says to run it once in a terminal in that folder first; the dashboard does not run it.
- **AC1.6.3** Given Kiro IDE isn't installed or can't start, When I press Run AIDLC, Then a Problem card says so with the fix, and the start command is still shown to copy.
- **AC1.6.4** Given Run AIDLC opens Kiro IDE, When I inspect how it was started, Then only `kiro` was started, with the checked folder as its only argument; nothing typed in the command panel can start it.

### US1.7 Every tab follows the chosen folder
- **Story:** As Omar (P2), I want the other tabs to show the folder I just started AI-DLC in, so that I can watch that work.
- **Priority:** Must Have. **Step:** see. **Traces:** FR1.14.
- **AC1.7.1** Given Run AIDLC succeeded for `C:\Projects\new-app`, When I open the Status, Agents, Doctor, Commands, Harnesses or Questions tab, Then each shows `C:\Projects\new-app`, and the header shows that folder.
- **AC1.7.2** Given Run AIDLC failed, When I open any other tab, Then it still shows the folder it showed before.

## US2 Status tab

### US2.1 See where the work is
- **Story:** As Omar (P2), I want to see the current work, its plan, phase, stage, leading agent and progress, so that I know the state without a terminal.
- **Priority:** Must Have. **Step:** see. **Traces:** FR2.1, FR2.2.
- **AC2.1.1** Given a piece of work is active, When I open the Status tab, Then I see its name, plan, current phase, current stage and the agent leading it.
- **AC2.1.2** Given 6 of the plan's 19 stages are approved, When I open the Status tab, Then progress reads "6 of 19 stages done".

### US2.2 See every stage and its state
- **Story:** As Grace (P3), I want a list of every stage marked with its state, so that I can show the audience the whole workflow.
- **Priority:** Must Have. **Step:** see. **Traces:** FR2.3.
- **AC2.2.1** Given the plan has stages in several states, When I view the stage list, Then each stage shows one of Done, Waiting, In progress, Next or Skipped as a word and an icon, in plan order.
- **AC2.2.2** Given a colour-blind viewer, When they read the list, Then every state is readable from its word alone.

### US2.3 See what is waiting for me
- **Story:** As Omar (P2), I want a "Waiting for you" section when a stage needs my approval, so that I never miss a gate.
- **Priority:** Must Have. **Step:** see. **Traces:** FR2.4.
- **AC2.3.1** Given a stage is waiting for approval, When I open the Status tab, Then "Waiting for you" names the stage and its output files.
- **AC2.3.2** Given dashboard approvals are not built or not enabled, When I view "Waiting for you", Then it tells me to answer in the harness chat and offers Copy reply.

### US2.4 Understand an empty project
- **Story:** As Nadia (P1), I want to be told when nothing has started yet, so that an empty Status tab doesn't look broken.
- **Priority:** Must Have. **Step:** see. **Traces:** FR2.5.
- **AC2.4.1** Given the project has no AI-DLC work, When I open the Status tab, Then it shows "Nothing started yet" with a link to the Start tab.

### US2.5 Keep the status up to date
- **Story:** As Grace (P3), I want status to refresh on its own during a demo, so that the screen follows the workflow as it moves.
- **Priority:** Must Have. **Step:** see. **Traces:** FR2.6.
- **AC2.5.1** Given the page is open and visible, When 5 seconds pass, Then status refreshes and the footer shows the time of the last successful refresh.
- **AC2.5.2** Given I press Refresh, When it completes, Then status is updated at once.
- **AC2.5.3** Given a refresh fails, When I look at the Status tab, Then the previous data stays visible, marked with when it was last updated and why the refresh failed.

## US3 Agents tab

### US3.1 See all agents and what they do
- **Story:** As Grace (P3), I want a card for every agent with what it does, so that I can explain the roles to a group.
- **Priority:** Should Have. **Step:** see. **Traces:** FR3.1, FR3.3.
- **AC3.1.1** Given the project's `.kiro/agents/` folder defines 14 agents, When I open the Agents tab, Then I see 14 cards, each with a display name and description.
- **AC3.1.2** Given the product lead and architecture reviewer agents, When I view their cards, Then each is marked "Review only".

### US3.2 See who is working now
- **Story:** As Omar (P2), I want the agent leading the current stage highlighted, so that I know who is doing the work.
- **Priority:** Should Have. **Step:** see. **Traces:** FR3.2.
- **AC3.2.1** Given the current stage is led by the designer agent, When I open the Agents tab, Then the designer card is marked "Working now" and no other card is.

### US3.3 Find an agent quickly
- **Story:** As Grace (P3), I want to filter the agent cards, so that I can jump to the one I'm talking about.
- **Priority:** Should Have. **Step:** see. **Traces:** FR3.4.
- **AC3.3.1** Given I type "arch" in the filter, When the list updates, Then only cards whose name or description contains "arch" show.
- **AC3.3.2** Given I type text no card contains, When the list updates, Then it shows "No agent matches '<text>'".

### US3.4 Cope with missing or unreadable agent files
- **Story:** As Omar (P2), I want the Agents tab to keep working when a file is unreadable, so that one bad file doesn't hide the rest.
- **Priority:** Should Have. **Step:** see. **Traces:** FR3.5, FR3.6.
- **AC3.4.1** Given one agent file cannot be read, When I open the Agents tab, Then its card shows "Could not read" with the file name and the other cards show normally.
- **AC3.4.2** Given no agent files are found, When I open the Agents tab, Then a Problem card says "AI-DLC agents not found in this project".

## US4 Doctor tab

### US4.1 Run doctor and read the result
- **Story:** As Omar (P2), I want to run AI-DLC's doctor and see the result as cards, so that I can spot problems quickly.
- **Priority:** Should Have. **Step:** check. **Traces:** FR4.1, FR4.5.
- **AC4.1.1** Given I press Run doctor, When the check finishes, Then I see one card per group marked Pass, Warning or Problem with its count, and the summary line.
- **AC4.1.2** Given the same check run in a terminal in this folder at the same time reports N problems and M warnings, When I compare, Then the dashboard reports the same N and M.
- **AC4.1.3** Given some groups have problems or warnings, When the result shows, Then those groups are listed first and expanded and passing groups are collapsed.

### US4.2 See the raw doctor output
- **Story:** As Omar (P2), I want to see doctor's exact output, so that I can copy it into a support request.
- **Priority:** Should Have. **Step:** check. **Traces:** FR4.2.
- **AC4.2.1** Given a doctor result is shown, When I turn on "Show raw output", Then I see the check's text exactly as AI-DLC printed it.

### US4.3 Know how to fix a blocked AI-DLC
- **Story:** As Nadia (P1), I want clear fix steps when AI-DLC can't run, so that I can solve it myself.
- **Priority:** Should Have. **Step:** check. **Traces:** FR4.3.
- **AC4.3.1** Given running `aidlc` fails with "Access is denied", When the check ends, Then a Problem card says "AI-DLC could not run on this computer" and lists: check it is installed and on PATH, allow it in the sandbox or security software, reopen the tool.
- **AC4.3.2** Given `aidlc` is not installed, When the check ends, Then the same Problem card is shown.

### US4.4 Avoid running doctor twice
- **Story:** As Omar (P2), I want the button to wait while doctor runs, so that I don't start two checks at once.
- **Priority:** Should Have. **Step:** check. **Traces:** FR4.4.
- **AC4.4.1** Given doctor is running, When I look at the button, Then it reads "Running..." and is disabled.
- **AC4.4.2** Given doctor is running, When I click the button again, Then no second check starts.

## US5 Commands tab

### US5.1 Run a read-only command from the list
- **Story:** As Omar (P2), I want to run listed AI-DLC commands with one click and read their explanation, so that I don't mistype them.
- **Priority:** Should Have. **Step:** act. **Traces:** FR5.1, FR5.4.
- **AC5.1.1** Given the Commands tab, When I view the "Check and status (read-only)" group, Then it lists at least `aidlc doctor`, `aidlc status` and `aidlc version`, each with a one-line explanation, Run and Copy.
- **AC5.1.2** Given I press Run on `aidlc version`, When it finishes, Then a card shows "Finished", the output, "Show raw output" and Copy output.
- **AC5.1.3** Given a command fails with exit code 2, When it finishes, Then the card reads "Failed with code 2".

### US5.2 Confirm before changing the workflow
- **Story:** As Omar (P2), I want to confirm before a command changes the workflow, so that I don't change it by accident.
- **Priority:** Should Have. **Step:** act. **Traces:** FR5.2.
- **AC5.2.1** Given I press Run on a command in "Changes the workflow", When the dialog opens, Then it names the command and its effect and nothing has run yet.
- **AC5.2.2** Given the dialog is open, When I choose Cancel, Then nothing runs and focus returns to the Run button.
- **AC5.2.3** Given the dialog is open, When I choose "Yes, run it", Then the command runs and its result card shows.

### US5.3 Type an AI-DLC command safely
- **Story:** As Omar (P2), I want to type any `aidlc` command, so that I can run ones not in the list, without risking other programs running.
- **Priority:** Should Have. **Step:** act. **Traces:** FR5.3.
- **AC5.3.1** Given I type `git status`, When I press Run, Then nothing runs, the message "Only aidlc commands can be run here" shows and my text stays in the box.
- **AC5.3.2** Given I type `aidlc version & del x`, When I press Run, Then nothing runs and the message names `&` as not allowed.
- **AC5.3.3** Given I type `aidlc version`, which matches a listed read-only command, When I press Run, Then it runs without a confirm dialog.
- **AC5.3.4** Given I type an `aidlc` command not in the read-only list, When I press Run, Then the confirm dialog opens before it runs.
- **AC5.3.5** Given any typed command runs, When it is started, Then its arguments are passed directly to `aidlc` and no shell is used.

### US5.4 Stay in control of long or repeated runs
- **Story:** As Omar (P2), I want slow commands stopped and double clicks ignored, so that the dashboard never hangs or repeats an action.
- **Priority:** Should Have. **Step:** act. **Traces:** FR5.5, FR5.6.
- **AC5.4.1** Given a command runs longer than 120 seconds, When the limit passes, Then it is stopped and its card says it timed out.
- **AC5.4.2** Given a command is running, When I double-click its Run button, Then it runs once.
- **AC5.4.3** Given a command is running, When I run a different read-only command, Then it runs.

## US6 Dashboard-approval test

### US6.1 Find out whether dashboard approvals can work
- **Story:** As Omar (P2), I want a repeatable test of whether AI-DLC accepts an approval from the dashboard with its checks on, so that we decide go or no-go on dashboard approvals early.
- **Priority:** Should Have. **Step:** decide. **Traces:** FR6.1, FR6.2, FR6.3, FR6.4, NFR2.
- **AC6.1.1** Given the documented test, When I run it, Then it uses a disposable test project and never real work.
- **AC6.1.2** Given the test runs, When it finishes, Then it records "go" or "no-go", with AI-DLC's refusal message on no-go.
- **AC6.1.3** Given the test runs, When I compare AI-DLC's settings before and after, Then no check was switched off, no bypass switch was set and the Guard Policy is unchanged.

## US7 Harnesses tab

### US7.1 See which harnesses are set up
- **Story:** As Grace (P3), I want to see every harness AI-DLC supports and which are set up, so that I can show where AI-DLC runs.
- **Priority:** Should Have. **Step:** extend. **Traces:** FR7.1, FR7.2.
- **AC7.1.1** Given this project is set up for Kiro IDE, When I open the Harnesses tab, Then Kiro IDE shows "Set up" and "In use", and harnesses not set up show "Not set up".
- **AC7.1.2** Given a harness is set up on an older AI-DLC release than the one installed, When I view its row, Then it shows a Warning and a "Refresh setup" action.

### US7.2 Set up or refresh a harness
- **Story:** As Omar (P2), I want to set up or refresh a harness from the dashboard, so that I don't need to look up the command.
- **Priority:** Should Have. **Step:** extend. **Traces:** FR8.1, FR8.2.
- **AC7.2.1** Given a "Not set up" harness, When I choose "Set up...", Then a confirm dialog names the harness and says project files will change, and nothing runs until I confirm.
- **AC7.2.2** Given I confirm, When AI-DLC's setup finishes, Then a result card shows its outcome.
- **AC7.2.3** Given setup fails, When the card shows, Then it includes AI-DLC's message and the raw output.

## US8 Questions tab

### US8.1 Walk through a stage's questions
- **Story:** As Nadia (P1), I want to step through a stage's open questions one at a time, so that answering them is less overwhelming.
- **Priority:** Should Have. **Step:** extend. **Traces:** FR9.1, FR9.2.
- **AC8.1.1** Given the current stage has 6 unanswered questions, When I open the Questions tab, Then it shows "Question 1 of 6" with its options, an Other field, and Previous and Next.
- **AC8.1.2** Given no questions are waiting, When I open the Questions tab, Then it shows "No questions waiting".

### US8.2 Send my answers to the chat
- **Story:** As Nadia (P1), I want a ready reply built from my choices, so that I can paste my answers into the chat.
- **Priority:** Should Have. **Step:** extend. **Traces:** FR9.3.
- **AC8.2.1** Given I chose option 2 for Q1 and option 1 for Q2, When I reach the end, Then I see a summary and a reply "Q1: 2, Q2: 1" with Copy reply.
- **AC8.2.2** Given the approval test has not reported "go", When I reach the end, Then the dashboard does not save my answers itself.

## US9 Dashboard approvals

### US9.1 Approve or request changes with a confirm step
- **Story:** As Omar (P2), I want to approve a waiting stage or request changes from the dashboard after confirming, so that I don't have to switch to the chat.
- **Priority:** Should Have. **Step:** decide. **Traces:** FR10.1, FR10.2.
- **AC9.1.1** Given the approval test reported "go" and a stage is waiting, When I view "Waiting for you", Then Approve and Request changes buttons show.
- **AC9.1.2** Given I press Approve, When the dialog opens, Then it names the stage and what happens next, and nothing is sent until I confirm.
- **AC9.1.3** Given I press Request changes, When the dialog opens, Then it asks what should change, and nothing is sent until I confirm.
- **AC9.1.4** Given the approval test reported "no-go", When I view "Waiting for you", Then no Approve or Request changes buttons show.

### US9.2 Fall back to the chat when an approval is refused
- **Story:** As Omar (P2), I want a clear message and a ready reply when AI-DLC refuses a dashboard approval, so that I can finish in the chat.
- **Priority:** Should Have. **Step:** decide. **Traces:** FR10.3.
- **AC9.2.1** Given AI-DLC refuses an approval I confirmed, When the result shows, Then a Problem card explains the approval must be given in the chat and offers Copy reply.

## US10 Shared frame and safety

### US10.1 Use the dashboard comfortably by keyboard, theme and screen
- **Story:** As Grace (P3), I want the dashboard readable on a projector and usable by keyboard and screen reader in light or dark mode, so that everyone in the room can follow.
- **Priority:** Should Have. **Step:** see. **Traces:** FR11.2, NFR9, NFR10, NFR11.
- **AC10.1.1** Given I use only the keyboard, When I move through the tabs and buttons, Then every function can be reached and used, arrow keys move between tabs, and dialogs keep focus until closed.
- **AC10.1.2** Given my computer is set to dark mode, When I open the dashboard, Then it uses the dark theme; Given light mode, Then the light theme.
- **AC10.1.3** Given a browser window 1280 pixels wide, When I view any tab, Then nothing overlaps or is cut off.
- **AC10.1.4** Given any tab is loading, empty, or failed, When I view it, Then it shows a distinct loading, empty, or error view.

### US10.2 Keep the dashboard private to my computer
- **Story:** As Grace (P3), I want the dashboard reachable only from my own computer, so that nobody on a shared network can see or drive it.
- **Priority:** Should Have. **Step:** see. **Traces:** NFR1.
- **AC10.2.1** Given the dashboard is running, When another machine on the network connects to my computer's address and port, Then the connection is refused.
- **AC10.2.2** Given a web page from another site sends a request to the dashboard, When the request arrives, Then it is rejected because its Origin is not the local address.

## Dependencies

- US1.3 uses the doctor check that US4.1 also uses; US1.3 is built first because it is Must Have.
- US2.3 and US9.1 share the "Waiting for you" section; US9.1 depends on US6.1 reporting "go".
- US7.2 and US5.2 share the confirm dialog.
- US8.2 saving answers depends on US6.1.

## INVEST Notes

- **Independent:** each story can be tested on its own with a prepared project folder; shared pieces (doctor check, confirm dialog) are noted under Dependencies.
- **Small:** one user-visible behaviour per story, two to five criteria each.
- **Testable:** every criterion is Given/When/Then, so it can be written as a failing test first.
- **Valuable:** each story names who benefits and why.
- **Priority note:** Start (US1) and Status (US2) are the only Must Have stories, as chosen; this is stricter than the backlog, and Delivery Planning settles the release boundary.
