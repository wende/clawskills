# Model Usage Skill

Check coding plan usage across MiniMax, Z.ai, and Kimi Code via their REST APIs.

## Usage

```bash
npx tsx scripts/model-usage.ts minimax   # MiniMax coding plan
npx tsx scripts/model-usage.ts zai       # Z.ai (GLM Coding)
npx tsx scripts/model-usage.ts kimi      # Kimi Code
npx tsx scripts/model-usage.ts all       # All services
```

## Authentication

If a script exits with `Not authenticated` or `Token expired`, run the auth helper:

```bash
npx tsx scripts/_auth.ts minimax   # Opens MiniMax login
npx tsx scripts/_auth.ts zai       # Opens Z.ai login
npx tsx scripts/_auth.ts kimi      # Opens Kimi login
```

This opens a Playwright browser window. Log in manually, and the script will extract and save the auth token automatically.

Tokens are saved to `scripts/.auth/<service>.json`.

## API Endpoints

| Service | Endpoint | Auth |
|---------|----------|------|
| MiniMax | `GET /v1/api/openplatform/coding_plan/remains` | HERTZ-SESSION cookie |
| Z.ai | `GET https://api.z.ai/api/monitor/usage/quota/limit` | Bearer token (localStorage) |
| Z.ai | `GET https://api.z.ai/api/biz/subscription/list` | Bearer token |
| Kimi | `POST /apiv2/kimi.gateway.billing.v1.BillingService/GetUsages` | Bearer token (localStorage) |
| Kimi | `POST /apiv2/kimi.gateway.order.v1.SubscriptionService/GetSubscription` | Bearer token |

## Notes

- No Playwright needed for usage checks — pure `fetch()` calls
- Playwright is only needed once for the initial login (`_auth.ts`)
- MiniMax uses session cookie auth; Z.ai and Kimi use JWT Bearer tokens from localStorage
- Tokens will expire and need re-authentication periodically
