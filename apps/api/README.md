# VoicePilot API

Express + TypeScript backend server for VoicePilot. Runs on port `8005` by default.

## Quick Start (Development)

1. Install dependencies from the repository root:

   ```bash
   npm install
   ```

2. Ensure environment variables are configured in `apps/api/.env` (or root `.env`). See [`.env.example`](../../.env.example) for the full list of variables.

   `src/config/env.ts` automatically loads `.env` from `apps/api/.env` and the repository root.

3. Start the API server in watch mode:

   ```bash
   cd apps/api
   npm run dev
   ```

   Or start the entire monorepo (`web`, `api`, etc.) from the repository root:

   ```bash
   npm run dev
   ```

4. Verify it is running:

   ```bash
   curl http://localhost:8005/health
   # {"status":"ok","provider":"vomyra"}
   ```

## Scripts

Run inside `apps/api/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start API server with hot reload (`tsx watch src/index.ts`) |
| `npm run dev:campaign-worker` | Run campaign worker standalone in watch mode |
| `npm run build` | Clean `dist/` and compile TypeScript (`tsc`) |
| `npm run start` | Start compiled production server (`node dist/index.js`) |
| `npm run start:campaign-worker` | Run compiled campaign worker standalone |
| `npm test` | Run tests (`src/__tests__/demoHardening.test.ts`) |

> Note: `src/index.ts` automatically starts `startCampaignWorker()` in the background, and initializes `WorkflowEngine` and `ZapierSubscriptionManager` on boot.

## Production (PM2)

From the repository root:

```bash
npm run rebuild
```

This builds the workspace and starts/restarts the PM2 apps defined in [`ecosystem.config.js`](../../ecosystem.config.js):
- `voicepilot-api` (`dist/index.js`, port `8005`)
- `voicepilot-campaign-worker` (`dist/workers/campaignWorker.js`)
- `voicepilot-frontend` (`apps/web`, port `3000`)

To start only the API via PM2:

```bash
npm run build --workspace=api
pm2 start ecosystem.config.js --only voicepilot-api
```

## API Route Groups

### Public / Webhook / OAuth
- `GET /health` — Health check
- `POST /api/v1/webhooks/razorpay` — Razorpay webhook (raw JSON body)
- `/api/v1/webhooks` — Provider webhooks
- `/api/v1/vomyra-tools` — Vomyra tool endpoints
- `/api/v1/demo-context` — Demo context endpoints
- `/oauth` & `/api/v1/oauth` — OAuth 2.0 provider routes (`/authorize`, `/approve`, `/token`)
- `/api/v1/zapier` — Zapier auth & subscriptions
- `/api/v1/ecosystem` — Ecosystem routes

### Protected (Supabase Bearer token required)
- `/api/v1/calls` — Calls
- `/api/v1/campaigns` — Campaigns
- `/api/v1/assistants` — Assistants
- `/api/v1/phone-numbers` — Phone numbers
- `/api/v1/payments` — Payments
- `/api/v1/connectors` — Connectors
- `/api/v1/workflows` — Workflows
