# Reliability Requirements: U1 u1-core

Upstream inputs: `requirements.md` (NFR4, NFR7), `functional-spec.md` and `rules.md` (U1), `contract-summary.md` (retries), `nfr-requirements-questions.md` (NQ4).

## Availability

No availability target: the dashboard runs while the person has it open. If the server stops, the person starts it again with the same command (NQ4).

| ID | Requirement | Measure |
|---|---|---|
| NFR7.7 | A failing unit never stops the core: an unreachable unit, a bad reply or an exception in one route gives that tab an error card and the rest keep working. | Test with a stub unit that fails |
| NFR7.8 | A missing, blocked or slow aidlc gives one Problem card with fix steps and never stops the dashboard. | Test with no aidlc on PATH and with access denied |
| NFR7.9 | When the server stops, every page shows "The dashboard isn't answering" and reconnects after 1, 2, 4, then every 5 seconds, then asks for the open tab's current state. | Test by stopping and restarting the server |
| NFR7.10 | A failed folder-switch hook never stops the switch; the failed units are named and their tabs show "Refresh needed". | Test with a failing stub hook |
| NFR4.1 | On an older Python, start-up stops with "Python 3.10 or later is required". | Test with the version check given an older version |

## Fault Tolerance and Recovery

The core keeps no data of its own beyond runs in progress and the kept output, so a restart loses nothing that matters. aidlc runs are never retried automatically, because a run can change the workflow. There is no backup to make: AI-DLC's own files are the record, and the dashboard only reads them.

## Graceful Degradation

A tab whose unit isn't built or didn't register shows UNKNOWN_ACTION as an error card; the frame and the other tabs keep working.
