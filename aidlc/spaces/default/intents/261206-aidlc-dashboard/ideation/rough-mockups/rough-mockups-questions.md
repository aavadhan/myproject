# Rough Mockups Questions

Built on `intent-statement.md`, `scope-document.md` and `intent-backlog.md`. The screens come from the backlog: start screen, workflow status, agents panel, doctor, command panel, harness status, harness setup/switch, question walkthrough, and dashboard approvals.

## Q1. [Designer] How should the screens be laid out?

A. One page with sections (status, agents, doctor, commands, harnesses) the user scrolls through
B. A side menu with one screen per area
C. Tabs across the top, one per area
D. Not yet defined; pick what suits a dashboard
X. Other (please specify)

[Answer]: C

## Q2. [Designer] What should a user see first when they open the dashboard?

The start screen must be ready for onboarding a team (scope definition).

A. The start screen for newcomers, with a way to jump to status
B. Workflow status, with the start screen one click away
C. Start screen when no AI-DLC work exists yet in the project, workflow status otherwise
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [Designer] How should command results (like doctor output) be shown?

A. As readable cards: each check with a pass, warning or problem mark
B. As the raw text output, exactly as the terminal shows it
C. Readable cards, with a "show raw output" toggle
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q4. [Designer] Are there brand guidelines, a design system, or a look to follow?

A. None; a clean, neutral look
B. Match the look of Kiro IDE (dark theme by default)
C. Light and dark themes, following the computer's setting
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q5. [Designer] Which screen sizes must it support? (select all that apply)

It runs in a browser on the user's Windows machine.

A. Desktop or laptop browser window
B. A narrow browser window docked beside the IDE
C. Projected on a large screen for demos or workshops
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q6. [Designer] What accessibility level should it meet?

A. WCAG 2.1 AA: full keyboard use, screen reader labels, sufficient colour contrast
B. Keyboard use and colour contrast only
C. No specific requirement
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Layout (Q1): tabs across the top, one per area.
- First screen (Q2): the start screen for newcomers, with a way to jump to status.
- Command results (Q3): readable cards (each check marked pass, warning or problem), with a "show raw output" toggle.
- Look (Q4): light and dark themes, following the computer's setting.
- Screen sizes (Q5): desktop or laptop browser window.
- Accessibility (Q6): WCAG 2.1 AA: full keyboard use, screen reader labels, sufficient colour contrast.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
