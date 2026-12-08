# Scope Definition Questions

Built on `intent-statement.md`, `feasibility-assessment.md` and `constraint-register.md`. The intent review (R-02) and the feasibility RAID log (R3) both flagged that the first version is broad for an MVP, so these questions set the cut line.

Capabilities from the approved intent, referred to below by name:

- **Agents panel**: which agents exist and what each does
- **Workflow status**: current phase, stage and agent, and which gates are passed or waiting
- **Doctor button**: runs `aidlc --doctor` and shows the result
- **Command panel**: AI-DLC commands with explanatory text, run from the dashboard (confirm step for ones that change the workflow)
- **Harness status**: status of every harness configured in the project
- **Harness setup/switch**: set up or switch the project to any harness
- **Start screen**: how to open the harness and start a first `/aidlc "<what to build>"` task
- **Dashboard approvals**: approve gates and request changes from the dashboard (high risk R1: may need AI-DLC's human checks switched off)
- **Question walkthrough**: step through a stage's questions one at a time (accepted assumption)

## Q1. [Product owner] What is the smallest first version that is still worth using?

A. Read-only view: agents panel, workflow status, doctor button and start screen
B. The read-only view plus the command panel
C. The read-only view plus the command panel and harness status
D. Everything in the intent, in one release
E. Not yet defined
X. Other (please specify)

[Answer]: D

## Q2. [Product owner] Which capabilities are nice-to-have rather than must-have? (select all that apply)

Anything you pick here is still planned, just after the must-haves.

A. Harness setup/switch
B. Dashboard approvals
C. Question walkthrough
D. Harness status
E. None; all are must-have
X. Other (please specify)

[Answer]: A, B, C, D

## Q3. [Product owner] How should dashboard approvals be handled in the plan?

Feasibility rated this low-feasibility and high-risk (R1): AI-DLC may refuse approvals that don't come from a person in the chat.

A. Last item, behind a go/no-go check: first prove whether AI-DLC accepts a dashboard approval with its checks on; if not, decide then
B. Build it early, with the checks switched off by the person's explicit choice
C. Leave it out of this first version entirely; approvals stay in chat
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [Product owner] In what order should the work be built?

A. Value first: the screens people use most (status, doctor, start screen) come first
B. Risk first: the riskiest items (running commands, dashboard approvals) come first, to learn early
C. Dependency first: the parts everything else relies on (reading AI-DLC data, running commands safely) come first
D. Not yet defined
X. Other (please specify)

[Answer]: A, B, D

## Q5. [Product owner] Is any capability tied to a specific event?

Feasibility recorded no fixed date overall, but the intent mentions a demo, workshop or training.

A. No; no capability has a date
B. The read-only view must be ready for a demo or workshop; the rest can follow
C. The start screen must be ready for onboarding a team; the rest can follow
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q6. [Product owner] Build order: value first or risk first?

In Q4 you chose both value first and risk first (and "not yet defined"). In Q3 you also put dashboard approvals last, behind a go/no-go check, and in Q5 the start screen is tied to onboarding a team. One order has to lead.

A. Value first, with the start screen first for onboarding; dashboard approvals last behind the go/no-go check
B. Value first, but run a small early test of whether AI-DLC accepts a dashboard approval, so the go/no-go decision comes early; build the approval feature itself last
C. Risk first: running commands and the dashboard-approval test come first, then the screens
D. Not yet defined; leave the order to delivery planning
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- First version (Q1): everything in the approved intent ships in one release.
- Must-have (Q2): agents panel, workflow status, doctor button, command panel and start screen.
- Nice-to-have, built after the must-haves in the same release (Q2): harness status, harness setup/switch, dashboard approvals and question walkthrough.
- Dashboard approvals (Q3, Q6): last item, behind a go/no-go check; a small early test of whether AI-DLC accepts a dashboard approval with its checks on brings the go/no-go decision forward.
- Build order (Q4, Q6): value first, with the start screen first for onboarding a team.
- Dates (Q5): the start screen must be ready for onboarding a team; the rest can follow.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
