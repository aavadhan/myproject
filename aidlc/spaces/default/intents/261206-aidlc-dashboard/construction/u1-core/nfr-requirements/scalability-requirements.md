# Scalability Requirements: U1 u1-core

Upstream inputs: `requirements.md` (NFR1, NFR5, NFR7), `functional-spec.md` (U1), `nfr-requirements-questions.md` (NQ3).

One person on one computer by design (NFR1): nothing scales out. What has to stay bounded is the work on that one machine.

| ID | Requirement | Target |
|---|---|---|
| NFR5.1 | Connected pages at once | Up to 10; an 11th WebSocket handshake is refused with HTTP 503 and the message "Too many dashboard tabs are open. Close one and reload."; the frame shows that message in its connection notice and does not retry on its own (NQ3) |
| NFR5.2 | Requests handled together | Each request on its own thread, so a 120-second run never blocks other tabs |
| NFR5.3 | aidlc runs at once | One per run key; different keys run side by side (BR2.8) |
| NFR5.4 | Registered feature units | Up to 20 registrations, more than the 8 planned; a 21st is refused with BAD_REGISTRATION |
| NFR5.5 | Kept output | At most 10 MB per run key, released when the next run with that key starts |

## Growth

The registration point (C9) lets new tabs be added without changing the core, so adding a feature unit needs no core change (Delivery Planning, finding S4 on the Extensions page).
