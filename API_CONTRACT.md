# Kiro Life API contract (planned backend)

The first UI version is local/demo-only. The following endpoints are a practical contract for the FastAPI backend that will replace localStorage in the connected build.

All endpoints except the health check must authenticate the Telegram Mini App `initData`. The frontend helper in `src/api.ts` sends it as `Authorization: tma <initData>`. The backend must validate Telegram's signature and `auth_date` before resolving the Telegram user ID.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/v1/me` | Get or initialize the current player's profile and account summary |
| POST | `/v1/characters` | Create the player's character once |
| GET | `/v1/city/places` | List available city locations |
| POST | `/v1/city/events/{event_id}/decisions` | Submit a decision; server calculates its effects |
| GET | `/v1/bank/transactions` | Read current player's ledger |
| POST | `/v1/bank/deposit` | Move cash to bank atomically |
| POST | `/v1/bank/withdraw` | Move bank funds to cash atomically |
| GET | `/v1/jobs` | List available jobs and requirements |
| POST | `/v1/jobs/apply` | Apply for a job; server validates qualifications |
| POST | `/v1/jobs/work-shift` | Complete a shift with server-side cooldown and reward calculation |
| GET | `/v1/assets` | List player's assets |
| POST | `/v1/assets/purchase` | Purchase an available asset atomically |
| GET | `/v1/relationships` | List relationships and pending requests |
| POST | `/v1/relationships/requests` | Send a relationship request to another player |
| POST | `/v1/relationships/requests/{id}/respond` | Accept or reject a request |

## Required server-side rules

1. Never accept a `telegram_user_id` from the request body as the authenticated identity. Derive it from validated initData.
2. Never accept client-calculated balances, salaries, XP, health, or event rewards. The backend owns game rules.
3. Bank movements and purchases must use a database transaction with a locked account row, a unique idempotency key, and one immutable ledger entry.
4. Prevent negative balances and duplicate rewards. Use server-side cooldowns for work shifts and recurring events.
5. Relationship and marriage requests are between two real player accounts. Only the target player can accept; either party can end an existing relationship under game rules.
6. Keep Supabase service-role credentials and the Telegram bot token on the server only.
