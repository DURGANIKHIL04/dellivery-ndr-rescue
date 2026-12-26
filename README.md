# Dellivery NDR Rescue
An agent that chats with customers after a failed COD delivery (English, Hinglish, Hindi, Tamil), confirms the fix and writes it to the TMS. No dependencies; Node 20+.

## Run
    ADMIN_TOKEN=change-me ENABLE_TEST_HOOKS=1 TMS_API_KEY=<key> npm start
Console: http://localhost:3000 (press "Sync from TMS"). Customer chat: "Open customer chat" on any shipment.

| Variable | Purpose | Default |
|---|---|---|
| ADMIN_TOKEN | console password | console locked |
| TMS_API_KEY | polling, webhook, chat write-back | none |
| TMS_BASE_URL | TMS address | sandbox |
| ENABLE_TEST_HOOKS | `1` enables /api/eval | off |
| REMINDER_MINUTES | reminder delay, then handoff | 30 |
| MAX_PER_POLL | new chats per 5-minute poll | 25 |

## Test
`npm test` covers lost-response idempotency, confirmation, pincode and STOP. `npm run eval` scores intent/slot extraction on the 300 samples: 100% (279/279) replies-present cases. The rules were tuned on these samples, so expect lower accuracy on unseen text.

## Cost per rescued shipment
No LLM is used, so model cost is ₹0. Hosting and real WhatsApp fees are not included.

## Known limits
JSON-file storage (lost on redeploy of a free host), one instance, no voice call, no per-brand config, no explicit calendar dates such as "28th".
