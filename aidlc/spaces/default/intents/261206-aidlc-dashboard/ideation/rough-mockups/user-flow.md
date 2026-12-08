# User Flow: AI-DLC V2 Dashboard

Upstream inputs: `intent-statement.md`, `scope-document.md`, `intent-backlog.md`. Screens are in `wireframes.md`.

## Primary Flow: a newcomer starts a first task (success measure from the intent)

```
Open dashboard
     |
     v
[Start tab] --(Step 2: Run doctor)--> Pass? --no--> [Problem card + fix steps] --> fix --> re-run
     |                                   |
     |                                  yes
     v                                   v
Type what to build --> [Copy command] --> paste into harness chat --> AI-DLC asks questions
     |
     v
[Status tab] shows the new work, its current stage and agent
```

Text fallback: open the dashboard on the Start tab; run doctor; if it reports a problem, follow the fix steps and run it again; type what to build; copy the `/aidlc "<what to build>"` command; paste it into the harness chat; then watch the Status tab show the new work.

## Flow 2: experienced user checks status and acts

```
Open dashboard --> [Go to status] --> [Status tab]
                                          |
                     +--------------------+--------------------+
                     |                                         |
              Gate waiting?                             Need a command?
                     |                                         |
     approvals built ("go")? --no--> [Copy reply] -> chat      v
                     |                                   [Commands tab]
                    yes                                        |
                     v                              read-only? -+- changes workflow?
              [Approve] / [Request changes]            |                |
                     |                               [Run]        [Run...] -> confirm
                     v                                 |                |
              Confirm dialog --> Yes --> result card <-+----------------+
```

Text fallback: from the Start tab, go to status. If a gate is waiting and dashboard approvals exist, approve or request changes, confirm, and see the result; otherwise copy the reply and answer in the chat. To run a command, open the Commands tab: read-only commands run straight away, workflow-changing ones ask to confirm first; the result shows as a card.

## Flow 3: set up a harness

Harnesses tab -> pick a harness marked "Not set up" -> Set up... -> confirm -> result card (Pass or Problem with raw output).

## Flow 4: walk through a stage's questions

Questions tab -> answer each question -> Next -> at the end, a summary of answers. How the answers reach AI-DLC depends on the dashboard-approval test (see `wireframes.md` assumptions).

## Error and Recovery Paths

| Situation | What the user sees | Recovery |
|---|---|---|
| `aidlc.exe` blocked from running | Problem card: "AI-DLC could not run on this computer" | Fix steps: allow it in the sandbox or security software, then Run again |
| No AI-DLC work in the project | Status tab: "Nothing started yet" | Link to the Start tab |
| AI-DLC refuses a dashboard approval | Problem card explaining approvals must come from the chat | Copy reply and answer in the chat |
| User cancels a confirm dialog | Nothing runs | Focus returns to the button |

## Decision Points

- Doctor result: Pass, Warning or Problem.
- Dashboard approvals available: only after a "go" from the dashboard-approval test (PU-02).
- Command type: read-only runs at once; workflow-changing asks to confirm.

## Assumptions & Open Questions

- [assumption] The Status tab refreshes when the user presses Refresh; automatic refresh is decided later.
