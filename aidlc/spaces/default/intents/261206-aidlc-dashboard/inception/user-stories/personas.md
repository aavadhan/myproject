# Personas: AI-DLC V2 Dashboard

Upstream inputs: `requirements.md` (Requirements Analysis), `intent-statement.md` and `stakeholder-map.md` (Intent Capture). UQ numbers refer to `user-stories-questions.md`.

Three personas (UQ1), in priority order.

## P1 Nadia, newcomer to AI-DLC

- **Role:** developer on a team that is starting to use AI-DLC; has never run an AI-DLC workflow.
- **Goals:** get from "nothing set up" to a first `/aidlc` task without asking anyone; know whether her setup works.
- **Pain points:** doesn't know which commands exist or what they do; terminal output is long and hard to read; unsure whether the harness is set up right.
- **Context:** Windows laptop, Kiro IDE open beside a browser window.
- **Why first:** the start screen must be ready for onboarding a team (`scope-document.md`), and "a newcomer starts a first task without help" is a success measure (`requirements.md`).

## P2 Omar, experienced AI-DLC developer

- **Role:** developer who runs AI-DLC workflows regularly.
- **Goals:** see at a glance where the work is and what is waiting for him; run commands without retyping them; check install health quickly.
- **Pain points:** has to run several commands and read long output to know the state; mistypes commands.
- **Context:** Windows desktop, several projects, opens the dashboard many times a day.

## P3 Grace, workshop facilitator

- **Role:** demos AI-DLC to a group in a workshop or training session.
- **Goals:** show the whole workflow on one screen; walk attendees through what each agent does; keep the demo safe on a shared network.
- **Pain points:** switching between terminal and chat during a demo loses the audience; worries about exposing her machine on venue Wi-Fi.
- **Context:** Windows laptop, projected to a room.

## Relationships

- Grace teaches people who become Nadia; Nadia grows into Omar.
- Omar and Grace share the Status and Agents tabs; Nadia relies on the Start tab.
- The team lead decides priority (`stakeholder-map.md`) but does not use the dashboard directly, so is not a persona.
