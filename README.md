# PageProof — Verified Usage Accessibility SaaS

PageProof is a B2B accessibility auditing SaaS built for international web agencies and SaaS companies. It scans public websites with Playwright and `@axe-core/playwright`, persists evidence-based reports in MongoDB Atlas, optionally generates AI remediation guidance via Ollama, and implements **Verified Usage Billing** using Stripe Checkout, Stripe Billing Meters, and signature-verified webhooks.

> **Important:** Automated accessibility checks detect technical WCAG patterns and do not constitute legal accessibility certification.

---

## Verified Usage Billing Architecture

PageProof enforces strict server-side invariants so customers are billed **only** for completed scans with persisted reports:

1. **Stripe Sandbox Subscription Activation**:
   - Customers enter their workspace email (`POST /api/workspace`) and initiate Stripe-hosted Checkout (`POST /api/billing/checkout`) for the Starter Plan (`$5.00/month` base licensed price + `$0.05/completed page` metered price).
   - The workspace remains `inactive` / `pending_checkout` until `POST /api/stripe/webhook` verifies the `stripe-signature` header via `stripe.webhooks.constructEvent`, records the Stripe `event.id` in `ProcessedWebhookEvent` (unique index), and activates the workspace from `checkout.session.completed` / `customer.subscription.*`.
2. **Persist-Before-Bill Ordering**:
   - `executeVerifiedScanJob` validates the target URL (and every redirect inside Playwright) against SSRF policies (`localhost`, RFC1918 private networks, link-local/metadata IPs, unsafe schemes/ports).
   - Only when Playwright + Axe finishes a page (`status === 'completed'`) does the server persist the `Report` in MongoDB **first**.
   - Only **after** MongoDB confirms persistence does `recordVerifiedPageUsage` call `stripe.billing.meterEvents.create` with a deterministic `identifier` (`pp_scan_<scanJobId>_<pageIndex>`).
3. **Zero-Charge Failures & Idempotency**:
   - Failed scans, HTTP 4xx/5xx pages, timeouts, and SSRF rejections emit **0** Stripe meter events (`usageBilling.status = 'not_applicable'`).
   - Repeated requests carrying the same `Idempotency-Key` return the existing `ScanJob` and `Report` records without re-scanning or re-billing.
   - `UsageEvent` enforces unique indexes on both `reportId` and `identifier`, and Stripe enforces 24-hour rolling deduplication on `identifier`.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your Sandbox / Atlas values:

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Public app URL (e.g. `https://pageproof.onrender.com` or `http://localhost:3000`) |
| `SESSION_SECRET` | Yes | Random 32+ char secret for HMAC-signing the `pageproof_ws` workspace cookie |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `STRIPE_SECRET_KEY` | Yes | Stripe **Sandbox** secret key (`sk_test_...`; live keys are rejected) |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret (`whsec_...`) for `/api/stripe/webhook` |
| `STRIPE_BASE_PRICE_ID` | Yes | Recurring `$5.00/month` licensed price ID (`price_...`) |
| `STRIPE_METERED_PRICE_ID` | Yes | Recurring `$0.05/unit` metered price ID (`price_...`) linked to the meter |
| `STRIPE_METER_ID` | Recommended | Stripe Billing Meter ID (`mtr_...`) for live meter summary reads |
| `STRIPE_METER_EVENT_NAME` | Yes | Meter event slug (default: `pageproof_completed_scan`) |
| `OLLAMA_BASE_URL` | Optional | Ollama endpoint for AI remediation suggestions (e.g. `http://127.0.0.1:11434`) |
| `OLLAMA_MODEL` | Optional | Defaults to `llama3.1:latest` |
| `OLLAMA_API_KEY` | Optional | Bearer token if pointing to a protected remote Ollama proxy |
| `SCAN_TIMEOUT_MS` | Optional | Per-page Playwright navigation timeout in ms (default: `30000`) |
| `MAX_PAGES_PER_JOB` | Optional | Upper bound for pages per job (default: `3`) |

---

## Setup Instructions

### 1. Install Dependencies & Browser

```bash
npm install
npx playwright install chromium
```

### 2. Provision Stripe Sandbox Meter & Prices

```bash
# Ensure STRIPE_SECRET_KEY=sk_test_... is set in your environment
npm run stripe:setup
```

Copy the printed `STRIPE_METER_ID`, `STRIPE_BASE_PRICE_ID`, and `STRIPE_METERED_PRICE_ID` into `.env`.

### 3. Configure Stripe Webhook

Point a Stripe Sandbox webhook endpoint to:

```
https://<your-public-domain>/api/stripe/webhook
```

Subscribe to events:
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

### 4. Run Locally

```bash
npm run dev
```

### 5. Deploy on Render (Docker)

1. Push this repository to a public GitHub repository.
2. In Render, create a new **Web Service** (or Blueprint using `render.yaml`) with **Docker** runtime.
3. Configure all environment variables from `.env.example` (with `NEXT_PUBLIC_APP_URL` set to your Render URL).
4. Set the health check path to `/api/health`.

---

## API Contracts

- `GET /api/health` — Service & MongoDB health probe.
- `GET /api/workspace` — Current workspace + aggregate scan & billing stats.
- `POST /api/workspace` — `{ email, name? }` -> creates/loads workspace & sets signed `httpOnly` cookie.
- `PATCH /api/workspace` — `{ name?, aiRemediationEnabled?, maxPagesPerJob? }` -> updates workspace settings.
- `DELETE /api/workspace` — Clears workspace session cookie.
- `POST /api/billing/checkout` — Creates Stripe Checkout Session for Starter Plan (`$5/mo` + metered `$0.05/page`).
- `GET /api/billing/usage` — Usage summary, Stripe Billing Meter aggregate, and `UsageEvent` ledger.
- `POST /api/stripe/webhook` — Signature-verified Stripe webhook endpoint with `ProcessedWebhookEvent` deduplication.
- `GET /api/websites` / `POST /api/websites` — List or SSRF-validate & register websites.
- `GET /api/scans` / `POST /api/scans` — List scan jobs or run a verified scan (`{ url, maxPages }`, supports `Idempotency-Key` header).
- `GET /api/reports` / `GET /api/reports/[id]` — List persisted reports or inspect full Axe evidence & Gemini remediation.

---

## Two-Minute Demo Walkthrough

1. **0:00–0:25 — Workspace & Stripe Checkout**: Open PageProof, enter an agency email (e.g. `ops@agency.dev`), review the Starter Plan (`$5/mo + $0.05/completed page`), and click **Activate Starter Plan with Stripe** to complete Sandbox Checkout.
2. **0:25–0:45 — Webhook Activation**: Return to `/billing`, watch PageProof wait for and confirm real `checkout.session.completed` webhook activation (`Active` badge).
3. **0:45–1:25 — Live Scan & Evidence Report**: Open **Accessibility scans**, enter a public URL (e.g. `https://example.com`), click **Run scan**, and open the persisted report showing Critical/Serious/Moderate/Minor counts, rule IDs, CSS selectors, HTML evidence, and optional Gemini remediation.
4. **1:25–1:45 — Verified Billing & Failure Protection**: Attempt to scan an unreachable URL or `http://127.0.0.1` — show the SSRF block / failed scan records `$0.00` usage and zero meter events.
5. **1:45–2:00 — Stripe Ledger Verification**: Open **Usage and billing** and the Stripe Sandbox Dashboard to show the `$5/mo` subscription payment alongside the exact `pp_scan_...` meter event.
