# Team Allocation: AI-DLC V2 Dashboard

Upstream inputs: `bolt-plan.md`, `team-practices.md`.

A **Bolt** is one build pass over a piece of the work that ends in something that runs. A **mob** is the group that builds a Bolt together. Team Formation does not run in the `mvp` plan, so there is one mob: the AI developer agent (`aidlc-developer-agent`), with the person approving at each checkpoint.

| Bolt | Unit(s) | Mob | Person's part |
|---|---|---|---|
| B1 | U1 u1-core | aidlc-developer-agent | Approve the plan and the checkpoint |
| B2 | U9 ApprovalTest script | aidlc-developer-agent | Approve; read the go or no-go result |
| B3 | U4 u4-doctor | aidlc-developer-agent | Approve the plan and the checkpoint |
| B4 | U7 u7-harnesses | aidlc-developer-agent | Approve the plan and the checkpoint |
| B5 | U2 u2-start | aidlc-developer-agent | Approve; try Run AIDLC on a test folder |
| B6 | U3 u3-status | aidlc-developer-agent | Approve the plan and the checkpoint |
| B7 | U5 u5-agents | aidlc-developer-agent | Approve the plan and the checkpoint |
| B8 | U6 u6-commands | aidlc-developer-agent | Approve the plan and the checkpoint |
| B9 | U8 u8-questions | aidlc-developer-agent | Approve the plan and the checkpoint |
| B10 | U9 u9-approvals, the rest | aidlc-developer-agent | Approve; try one approval from the Status tab |

Reviews in each unit's design and code stages are done by the architecture reviewer agent, as the stages define. One mob, one Bolt at a time, so there is no cross-team board to keep.
