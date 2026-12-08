# User Stories Questions

Story plan, built on `requirements.md` (FR1-FR11, NFR1-NFR13):

- **Format:** "As a [persona], I want [goal], so that [benefit]", following INVEST, with Given/When/Then acceptance criteria and stable `US{group}.{seq}` and `AC{group}.{seq}.{n}` IDs.
- **Priority:** MoSCoW per story, informed by the backlog; the release boundary is settled in Delivery Planning.
- **Coverage:** every FR sub-requirement traced to at least one story; NFRs traced to stories where a user sees them, otherwise deferred to NFR Requirements.

## Q1. [Product owner] Who should the stories be written for?

The intent names experienced developers, newcomers, a team lead, and workshop attendees.

A. Two personas: a newcomer to AI-DLC and an experienced developer
B. Three personas: those two plus a workshop facilitator who demos AI-DLC to a group
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q2. [Product owner] How should the stories be grouped?

A. By feature: one group per tab (Start, Status, Agents, Doctor, Commands, Harnesses, Questions, plus approvals)
B. By workflow: onboard, see, check, act, extend, decide (the value stream in `scope-document.md`)
C. Not yet defined
X. Other (please specify)

[Answer]: A, B

## Q3. [Product owner] How small should each story be?

A. One story per requirement group (about 12 larger stories, many criteria each)
B. One story per user-visible behaviour (about 25 to 30 smaller stories, a few criteria each)
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q4. [Product owner] How should story priorities be set?

A. Follow the backlog: start screen, status, agents, doctor, commands and the approval test are Must Have; harness status, harness setup, question walkthrough and dashboard approvals are Should Have
B. Mark only the start screen and status as Must Have; everything else Should Have
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- Personas (Q1): three: a newcomer to AI-DLC, an experienced developer, and a workshop facilitator who demos AI-DLC to a group.
- Grouping (Q2): stories grouped by feature (one group per tab, plus approvals), and each story also tagged with its workflow step (onboard, see, check, act, extend, decide).
- Size (Q3): one story per user-visible behaviour, about 25 to 30 stories with a few criteria each.
- Priority (Q4): only the start screen and status stories are Must Have; everything else is Should Have. This is stricter than the backlog, which also had agents, doctor, commands and the approval test as must-haves; Delivery Planning settles the release boundary.
- Revised Start page (from the updated requirements FR1.1-FR1.14, NFR14): the Start stories (US1) are rewritten for the Greenfield and Brownfield options, the typed folder path, Run AIDLC opening Kiro IDE, the setup command shown when AI-DLC isn't set up, and every tab switching to the chosen folder. They stay Must Have. Other stories keep their IDs.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
