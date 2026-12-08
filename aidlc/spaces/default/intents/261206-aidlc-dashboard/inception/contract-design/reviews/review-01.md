## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-06T10:54:38Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > C2 CommandRunner /run and C1 commands.run | NFR2 (never set a bypass switch, never change Guard Policy, never turn a check off) is not stated anywhere in the contracts. C2 only requires the first argument to be `aidlc` and lists REJECTED_COMMAND, but no rule says which arguments are rejected. A typed `commandText` or a future `harnesses.setup` could pass `config set guard...`, `--guard-policy`, `--bypass` or `--clear-bypass` through unchecked. The NFRs named in the brief are also missing from the Decisions list, except NFR1. | Add a rule to C2 (and C1 `commands.run`) that CommandRunner rejects with REJECTED_COMMAND any argument list that sets a bypass switch, changes Guard Policy or turns a check off. Say whether this is an allow-list or a deny-list, and cite NFR2. | New |
| R-02 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > Contracts table C2-C7 against unit-of-work-dependency.md DAG | The contracts make U1 a consumer of U3-U9 (C4, C5, C6 and C7: LocalServer routes to them and pushes their data). The same units consume U1's C2 and C3. At unit level this is a two-way dependency (U1 <-> U3, U4, U5, U6, U7, U8, U9). `unit-of-work-dependency.md` says u1-core `depends_on: []` and "No cycles". A developer cannot tell how U1 can be built and tested first when its routing calls units that need U1. | State the direction of control. For example, feature parts register their route prefixes with LocalServer at start-up, so U1 depends only on a registration interface. Or move the routing and push wiring into a separate integration step. Then align the Consumer column and the dependency file. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > C6 /setup and C7 | FR8.1 requires a confirm dialog before harness setup. C1 `harnesses.setup` carries `confirmed`, but the internal C6 `/setup` body has only `harnessName`, with no `confirmed` field and no 428 response. C7 `/commands/run` has both. Enforcement is therefore only at C1, which is inconsistent with "every rule is enforced by the provider". | Add `confirmed` and a 428 CONFIRMATION_REQUIRED response to C6 `/setup`. Also give C7 `/questions/reply` and `/approvals/submit` request schemas that match the C1 params. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-design-questions.md Q2 vs contract-summary.md CQ2 | The person confirmed internal HTTP with "each part listening on this computer's loopback address only". The summary uses one shared internal listener with per-part path prefixes. The summary records this as an [assumption], but it also lists it under "Decisions applied" as CQ2. | Confirm the single-listener reading at the gate, or change it to one listener per part. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > C1 page load, C3 ProjectReader, Shared Schemas | Edge cases for NFR1, NFR3 and NFR8 are not spelled out. (a) The WebSocket handshake has no stated rejection status for a bad Host or Origin, and 403 NOT_LOCAL is given only for `/`. (b) `/static/{file}` and `/read` say nothing about `..` traversal or symlinks leaving the project. (c) Nothing says `output`, `message`, `detail`, file `text` and `rawOutput` are plain text that the page shows as text only (NFR8). (d) `/project` and several internal specs omit the `X-Internal-Token` parameter, though the blanket sentence covers them. | Add a one-line rule for each: handshake rejection, path normalisation for static and file reads, a plain-text-only note on the text fields, and the token parameter on every internal path. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > Shared Schemas Error.code vs C2 responses | The error code TIMED_OUT exists, but C2 returns a timed-out run as 200 with `outcome: timed-out` and never uses the code. C2 /run `timeoutSeconds` has a maximum of 120, but no response is defined for a larger value. | Either remove TIMED_OUT or say when it is used. Define the response to an over-limit `timeoutSeconds`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| none declared | n/a | Checked by hand: every edge in `unit-of-work-dependency.md` has a contract. U2 to U4 is C5, U2 to U7 is C6, U5/U8/U9 to U3 is C4, and U1 is C1-C3. C8 matches the ApprovalTestResult entity. The shared schema fields match `components.md` entities. All five Q&A choices (WebSocket, internal HTTP, `/v1`, one error shape, JSON result file) are reflected. NFR1 and NFR3 are addressed (loopback bind, Host/Origin check, internal token, no write endpoint). NFR2 and NFR8 are not stated in the contracts (see findings). |

### Summary

The contracts cover every dependency edge and entity and follow the person's five choices. Two points should be settled before approval: the missing NFR2 rule on rejected arguments, and the U1 <-> feature-unit two-way dependency. The remaining items are minor clarifications. A developer could build from this once those are settled.
