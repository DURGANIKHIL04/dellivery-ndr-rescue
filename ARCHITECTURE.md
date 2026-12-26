# Architecture
    TMS (poll every 5 min / webhook) -> server.js -> agent.js -> web chat
                                            |            |
                                        ops console    tms.js -> TMS writes

- **tms.js**: 28 requests/min per key, retries on 429/5xx/timeouts with backoff, pagination, and an Idempotency-Key hashed from AWB + NDR + action + body.
- **agent.js**: rules, not an LLM. Predictable, free, no PII sent to third parties, no invented promises. Trade-off: weaker on unusual phrasing; three misses hand over to the desk.
- **server.js**: per-conversation lock, timeline, reminder, takeover, metrics, eval hooks.

## Safety
Writes need an explicit "yes". Phone numbers are masked or hashed; logs carry AWB only. STOP calls the TMS opt-out and blocks the number. Test-hook TMS keys are held in memory only.
