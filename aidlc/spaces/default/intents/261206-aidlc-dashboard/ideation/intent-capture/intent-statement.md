# Intent Statement: AI-DLC V2 Dashboard

## Problem Statement

People using AI-DLC want one dashboard where they can see the status of all AI-DLC agents, find commands to run with explanatory text, check install health with a doctor button, work with harnesses, and start a first task with `/aidlc "<what to build>"`. [desc]

Three problems matter equally today: AI-DLC's state is hard to see because it lives in terminal commands and long text output; AI-DLC commands are easy to mistype; and getting started on a new project or harness is confusing. [Q1]

## Target Customer

The dashboard serves a mix of experienced developers and people new to AI-DLC. [Q2]

What each of them needs to see as "status": [Q3]

- Which AI-DLC agents exist and what each one is responsible for. [Q3]
- Which agent is working on the current stage. [Q3]
- Where the current piece of work is: phase, stage, and which approval gates are passed or waiting. [Q3]
- The health of the AI-DLC install, using the same checks `aidlc --doctor` runs. [Q3]

## Success Metrics

The first version succeeds when all three of these hold: [Q6]

- A user can see the full AI-DLC status on one screen without opening a terminal. [Q6]
- A newcomer can start their first `/aidlc` task using only the dashboard. [Q6]
- Running doctor from the dashboard gives the same result as `aidlc --doctor` in the terminal. [Q6]

## Initiative Trigger

The work is prompted by preparing a demo, workshop or training on AI-DLC, and by a team starting to use AI-DLC that needs an easier way in. [Q7]

## Initial Scope Signal

- Workflow-selected scope: `mvp` (workflow-selected). [scope]

User-confirmed product boundary for the first version: [Q4] [Q5] [Q9] [Q10] [Q11] [Q12]

- In: show the status of every harness configured in the project, set up or switch the project to any harness, and offer a start screen explaining how to open the harness and start a first task with `/aidlc "<what to build>"`. [Q4] [Q10]
- In: run any AI-DLC command from the dashboard, including ones that change the workflow. [Q5] [Q11]
- In: approve gates and request changes from the dashboard, with a confirm step before each one. [Q12]
- Out: multi-user access, logins, or hosting the dashboard for others to reach over a network. [Q9]
- Out: editing AI-DLC files (stages, agents, memory) from the dashboard. [Q9]

## Assumptions & Open Questions

- [assumption] The dashboard includes an interactive screen that walks a user through each AI-DLC stage question one at a time.
