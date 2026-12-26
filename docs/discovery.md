# Discovery note
## Users
NDR desk (40 agents, lead Fatima), Ops head (Ritu), COD customers, brands, couriers.
## Today
Courier marks an NDR; the desk calls from a spreadsheet, reaching about 35%, often after the return has started. About 18% of COD shipments fail first time; each RTO costs ₹150-200.
## Success metrics (4 weeks, pilot brands)
| Metric | Baseline | Target |
|---|---|---|
| RTO rate | 31% | below 24% |
| Re-attempt success | measure in week 1 | above 70% |
| Median time to resolve | measure in week 1 | under 2 hours |
| Contacted within 30 min | measure in week 1 | 100% |
## Week 1 measurement
Reply rate by language and reason, confirmation completion, handoff rate, wrong-write reports, TMS errors, cost per rescue.
## Scope
Chat in four languages; slot, address, prepaid and RTO write-back; one reminder; opt-out; console with takeover.
## Non-scope
Voice, real WhatsApp onboarding, discounts or refunds, courier routing, per-brand config.
## Risks
- No reply on chat: desk handoff; voice later.
- Misread message: confirm before every write.
- Lost TMS response: idempotency key.
- "Not ordered" may be a family member: confirm before RTO.
- Success metrics need courier outcomes; "rescued" here means a confirmed fix, not a delivery.
