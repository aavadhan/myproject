# Intent Capture Questions

## Sources

- [desc] Initial description: "Build or create AI-DLC V2 dashboard to see all AIDLC agents status , provide text with command to execute commands , Create aidlc doctor button to provide all status , create harness in dashboard - harness and start your first task with `/aidlc \"&lt;what to build&gt;\"`\n- Proceed by checking the approval gate at each stage"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Product owner] What problem should the dashboard solve first?

Your request lists several things the dashboard should do. This tells me which pain matters most, so the first version focuses on it.

A. Seeing AI-DLC's state is hard today: I have to run commands in a terminal and read long text output
B. Typing AI-DLC commands is error-prone: I want ready-made commands I can copy or run
C. Setting up a new project or harness is confusing: I want a guided start
D. All of the above matter equally
E. Not yet defined
X. Other (please specify)

[Answer]: D

## Q2. [Product owner] Who will use the dashboard?

This decides how much explanation the screens need and whether more than one person shares it.

A. Only me, on my own machine
B. Developers on my team, each on their own machine
C. People new to AI-DLC (for example in training or onboarding)
D. A mix of experienced developers and newcomers
E. Not yet defined
X. Other (please specify)

[Answer]: D

## Q3. [Product owner] What does "see all AI-DLC agents status" mean to you? (select all that apply)

AI-DLC has 14 agent roles (product, architect, developer, quality, and so on), plus the current workflow and its stages. "Status" could mean different things.

A. Which agents exist and what each one is responsible for
B. Which agent is working on the current stage right now
C. Where the current piece of work is: phase, stage, and which approval gates are passed or waiting
D. Health of the AI-DLC install (the same checks `aidlc --doctor` runs)
E. Not yet defined
X. Other (please specify)

[Answer]: A, B, C, D

## Q4. [Product owner] What do you mean by "create harness in dashboard"?

A harness is the tool AI-DLC runs inside (Kiro IDE, Kiro CLI, Claude Code, and others). Your request could mean a few different things here.

A. A panel showing which harness this project is set up for, and its status
B. A way to set up (or switch) the project for another harness from the dashboard
C. A starting screen that explains how to open the harness and start a first task with `/aidlc "<what to build>"`
D. All of the above
E. Not yet defined
X. Other (please specify)

[Answer]: D

## Q5. [Product owner] Should the dashboard run commands itself, or only show them?

Your request mentions "text with command to execute commands" and a doctor button. Running commands from a dashboard is more convenient but carries more risk than showing them to copy.

A. Only show commands with a copy button; I run them myself
B. Run read-only commands (like doctor and status) from buttons; show everything else to copy
C. Run any AI-DLC command from the dashboard, including ones that change the workflow
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q6. [Product owner] How will you know the first version is a success?

This becomes the measurable success criteria for the work.

A. I can see the full AI-DLC status in one screen without opening a terminal
B. A newcomer can start their first `/aidlc` task using only the dashboard
C. Running doctor from the dashboard gives the same result as `aidlc --doctor` in the terminal
D. All of the above
E. Not yet defined
X. Other (please specify)

[Answer]: D

## Q7. [Product owner] Why build this now?

A. The recent setup trouble (commands blocked, unclear status) showed the need
B. I'm preparing a demo, workshop, or training on AI-DLC
C. My team is starting to use AI-DLC and needs an easier way in
D. Not identified
X. Other (please specify)

[Answer]: B, C

## Q8. [Product owner] Who else has a say in this, and do they need updates?

A. Nobody else; I decide scope and priority myself, and no reporting is needed
B. My team lead or manager decides priority; I report progress informally
C. A wider group (team, workshop attendees) gives feedback; I share progress at the end
D. Not yet defined
X. Other (please specify)

[Answer]: B, C

## Q9. [Product owner] What should this first version leave out? (select all that apply)

The plan you chose is `mvp`, which ships the core and skips operations. This asks what the product itself should not do yet.

A. Multi-user access, logins, or hosting it for others to reach over a network
B. Editing AI-DLC files (stages, agents, memory) from the dashboard
C. Approving workflow gates from the dashboard (approvals stay in chat)
D. Supporting harnesses other than Kiro
E. None; nothing is ruled out yet
X. Other (please specify)

[Answer]: A, B, C, D

## Q10. [Product owner] Harness support in the first version

In Q4 you chose all harness features, including setting up or switching the project to another harness. In Q9 you left out support for harnesses other than Kiro. Which should the first version do?

A. Kiro only: show Kiro's harness status and the start-your-first-task guide; switching to other harnesses comes later
B. Show the status of every harness configured in the project, but only set up or switch to Kiro
C. Set up or switch to any harness from the first version (this drops the Q9 exclusion)
D. Not yet defined
X. Other (please specify)

[Answer]: B, C

## Q11. [Product owner] Which commands can the dashboard run?

In Q5 you chose to run any AI-DLC command, including ones that change the workflow. In Q9 you left out approving workflow gates from the dashboard. Which should the first version do?

A. Run any AI-DLC command except gate approvals and change requests; those stay in chat
B. Run read-only commands only (doctor, status, version); show the rest to copy
C. Run every command, including gate approvals (this drops the Q9 exclusion)
D. Not yet defined
X. Other (please specify)

[Answer]: A, C

## Q12. [Product owner] Gate approvals from the dashboard

In Q11 you chose both "keep gate approvals and change requests in chat" and "run every command, including gate approvals". Only one can hold for the first version.

A. Gate approvals and change requests stay in chat; the dashboard runs every other AI-DLC command
B. The dashboard can also approve gates and request changes, with a confirm step before each one
C. The dashboard shows each waiting gate and links back to the chat to answer it, but does not approve it
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- Problem (Q1): all of these matter equally: AI-DLC's state is hard to see, its commands are easy to mistype, and getting started on a project or harness is confusing.
- Users (Q2): a mix of experienced developers and newcomers to AI-DLC.
- Agent status (Q3): which agents exist and what each does, which agent is on the current stage, where the work is (phase, stage, gates passed or waiting), and install health (the `aidlc --doctor` checks).
- Harness (Q4, Q10): show the status of every harness configured in the project, set up or switch to any harness, and a start screen for the first `/aidlc "<what to build>"` task. This drops the earlier "Kiro only" exclusion.
- Commands (Q5, Q11, Q12): the dashboard runs any AI-DLC command, including gate approvals and change requests, with a confirm step before each approval or change request.
- Success (Q6): full AI-DLC status on one screen without a terminal; a newcomer starts a first `/aidlc` task from the dashboard alone; doctor in the dashboard matches `aidlc --doctor` in the terminal.
- Why now (Q7): preparing a demo, workshop or training, and a team starting to use AI-DLC.
- Stakeholders (Q8): a team lead or manager decides priority, with informal progress updates; a wider group (team, workshop attendees) gives feedback, with progress shared at the end.
- Left out of the first version (Q9, as revised by Q10 and Q12): multi-user access, logins and network hosting; editing AI-DLC files (stages, agents, memory) from the dashboard.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

## Assumption Confirmation

- [assumption] The dashboard includes an interactive screen that walks a user through each AI-DLC stage question one at a time.

A. Accept assumptions
B. Convert to follow-up questions

[Answer]: A. Accept assumptions
