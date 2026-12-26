# Dellivery NDR Rescue

A WhatsApp-style agent that contacts customers after a failed cash-on-delivery attempt, fixes the problem in their language and writes the result back to the transport management system (TMS).

**Live demo:** https://dellivery-ndr-rescue-gvd2.onrender.com (the console password is shared with reviewers separately)

## Features
- Chat in English, Hinglish, Hindi and Tamil
- Handles new delivery slots, address corrections, switching to online payment and return to origin
- Asks the customer to confirm before making a delivery change
- Checks pincode serviceability before updating an address
- Sends one reminder, then hands over to the ops desk
- Honours STOP by opting the customer out
- Ops console with filters, shipment timeline, human takeover and metrics

## How it works

    TMS (polling / webhook) -> Agent -> Web chat
                                 |
                           TMS write-back  +  Ops console

See [ARCHITECTURE.md](ARCHITECTURE.md) for the design and [docs/discovery.md](docs/discovery.md) for the discovery note.

## Run locally
Requires Node.js 20 or later. There are no packages to install.

    ADMIN_TOKEN=change-me ENABLE_TEST_HOOKS=1 TMS_API_KEY=<your-key> npm start

Open http://localhost:3000, enter the admin token and click **Sync from TMS**.

On Windows PowerShell:

    $env:ADMIN_TOKEN="change-me"; $env:ENABLE_TEST_HOOKS="1"; $env:TMS_API_KEY="<your-key>"; npm start

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `ADMIN_TOKEN` | Console password | Console locked |
| `TMS_API_KEY` | Polling, webhook and chat write-back | None |
| `TMS_BASE_URL` | TMS address | Sandbox |
| `ENABLE_TEST_HOOKS` | Set to `1` to enable `/api/eval` | Off |
| `REMINDER_MINUTES` | Wait before the reminder and handover | 30 |
| `MAX_PER_POLL` | New chats per 5-minute poll | 25 |

## Test hooks

    POST /api/eval/conversations                 {"awb", "tms_api_key"}
    POST /api/eval/conversations/{id}/messages   {"text"}

## Testing
- `npm test` checks retry after a lost response, confirmation before writing, pincode rejection and STOP.
- `npm run eval` scores intent and detail extraction on the sample conversations: 279/279 of those with customer replies. The rules were tuned on these samples, so accuracy on unseen messages will be lower.

## Safety
- Phone numbers are masked in the console.
- No language model is used, so no customer data is sent to an AI service.
- The agent never offers refunds, discounts or free delivery.

## Cost
Model cost is ₹0 per rescued shipment. Hosting and real WhatsApp fees are not included.

## Known limitations
- Data is stored in a JSON file and can be lost when a free host restarts.
- Runs as a single instance.
- No voice calls or per-brand settings.
- Calendar dates such as "28th" are not understood.
