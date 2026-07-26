# ItineraryAI — Complete Setup & Deployment Guide

This is the **click-by-click** guide to getting ItineraryAI running and deployed.
Claude Code already wrote 100% of the code. Your job is only to:

1. Create a few accounts and copy their keys.
2. Paste those keys into two `.env` files.
3. Follow the deploy steps.

**No coding required.** Read this whole document once before starting. The steps
are in the exact order you should do them.

> 💡 **Tip:** open a scratch notes file and paste each key into it as you collect
> it. You'll copy them all into the `.env` files together in Phase 2

## Table of contents

- [Prerequisites](#prerequisites)
- [Phase 1 — Get your accounts + keys](#phase-1--get-your-accounts--keys)
  - [Step 1 — Google Gemini (AI)](#step-1--google-gemini-api-key)
  - [Step 2 — Tavily (web search)](#step-2--tavily-api-key)
  - [Step 3 — Clerk (auth)](#step-3--clerk-authentication)
  - [Step 4 — Google Cloud (maps + autocomplete)](#step-4--google-cloud-maps--autocomplete)
  - [Step 5 — Razorpay (payments)](#step-5--razorpay-payments)
  - [Step 6 — GitHub repository](#step-6--create-your-github-repository)
- [Phase 2 — Fill in your .env files](#phase-2--fill-in-your-env-files)
- [Test locally](#test-locally)
- [Phase 3 — Push to GitHub](#phase-3--push-to-github)
- [Phase 4 — Deploy](#phase-4--deploy)
- [Master env var reference](#master-env-var-reference)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

Install these on your computer first:

| Tool                          | Check it's installed | Get it              |
| ----------------------------- | -------------------- | ------------------- |
| **Node.js 18+**               | `node --version`     | https://nodejs.org  |
| **Python 3.11+** (3.10 works) | `python --version`   | https://python.org  |
| **Git**                       | `git --version`      | https://git-scm.com |

> On Windows, `openssl` (used once in Step 5) ships with Git Bash. If `openssl`
> isn't found in PowerShell, open **Git Bash** and run it there.

---

## Phase 1 — Get your accounts + keys

You don't need to add keys to the app yet — the `.env` files already exist with
empty placeholders. You're just collecting values now.

---

### Step 1 — Google Gemini API key

This powers the AI itinerary generation.

1. Open **https://aistudio.google.com/apikey**
2. Sign in with your Google account.
3. Click **Create API key** → choose or create a Google Cloud project.
4. **Copy the key** — older keys start with `AIza`, newer ones with `AQ.`. Either
   format works fine, just paste whatever you were given.
5. Save it as: `GOOGLE_API_KEY=your_key`

🆓 _Free tier:_ no card required. `gemini-2.0-flash` has a generous free daily
request quota — plenty for development and light production use. If you ever
outgrow it, Gemini also has paid tiers with higher limits.

---

### Step 2 — Tavily API key

This is the real-time web search that stops the AI from inventing hotels and
restaurants.

1. Open **https://app.tavily.com**
2. Click **Get started** — sign up with Google or email (no card needed).
3. Your API key is shown on the dashboard home screen. It starts with `tvly-`.
4. Save it as: `TAVILY_API_KEY=tvly-...`

🆓 _Free tier:_ 1,000 searches/month — more than enough for development.

---

### Step 3 — Clerk (authentication)

Clerk handles sign-up, sign-in, Google OAuth, and stores the user's plan
(Free/Pro) in metadata — the app's freemium gating reads directly from there.

1. Open **https://clerk.com** → **Start building for free** → sign up.
2. Click **Create application**.
3. Name it `ItineraryAI`.
4. Under **"How will your users sign in?"** toggle on **Email** and **Google**.
5. Click **Create application**.
6. Ignore the quickstart screen → click **API Keys** in the left sidebar.
7. Copy both keys:
   - **Publishable key** — starts with `pk_test_`
   - **Secret key** — click _Show_, then copy — starts with `sk_test_`
8. Save them:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```

**Enable Google sign-in properly:** left sidebar → **User & Authentication →
Social connections → Google → toggle on**. In development Clerk configures Google
OAuth automatically — no Google Cloud setup needed for _auth_ (that's separate
from Step 4, which is for maps).

🆓 _Free tier:_ 10,000 monthly active users.

---

### Step 4 — Google Cloud (maps + autocomplete)

You need **one** Google API key with **two** APIs enabled. It powers the map on
the itinerary page and the destination autocomplete dropdown.

**4a — Create the project and enable the APIs**

1. Open **https://console.cloud.google.com**
2. Sign in. Top bar → project dropdown → **New Project**.
3. Name it `ItineraryAI` → **Create**. Make sure it's selected afterward.
4. Left sidebar → **APIs & Services → Library**.
5. Search **"Maps Embed API"** → open it → **Enable**.
6. Back to **Library** → search **"Places API"** → open it → **Enable**.

**4b — Create the API key**

1. Left sidebar → **APIs & Services → Credentials**.
2. **+ Create Credentials → API key**. Copy the key — older keys start with
   `AIza`, newer ones with `AQ.`; either format is fine.
3. Click **Edit API key** → under **APIs that can be accessed using this key**,
   open the "Select API restrictions" dropdown → uncheck everything except
   **Maps Embed API** and **Places API** (not "Places API (New)" — this app
   calls the legacy Places endpoint) → confirm only those two remain in
   **Selected APIs** below → **Save**.
4. Under **Application restrictions**, leave it on **None** — this key is
   reused both in the browser (map embed) and on the server (Places proxy),
   and "Websites" restriction only checks the browser `Referer` header, which
   would block the server-side calls. The API restriction above already
   scopes what this key can do.
5. Save the key **twice** (same value, two names — one for the browser, one server-side):
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_KEY=your_key
   GOOGLE_MAPS_KEY=your_key
   ```

💳 _Billing:_ Google requires a billing account attached, but Maps Embed has a
generous free tier ($200/month credit) and Places Autocomplete is free up to
~10k requests/month. A new app won't be charged just for existing. Attach a
card/UPI autopay mandate under **Billing**.

> ⚠️ **Don't cancel the autopay mandate from your bank/UPI app** (e.g. PhonePe)
> after setting it up — that leaves Google's records pointing at a payment
> method that will fail when checked, which can flag the payment method as
> invalid and suspend billing (and the APIs with it). If you want to remove
> billing, do it from **Google Cloud Console → Billing** directly, not from
> the bank side.

**4c — Guarantee you're never actually charged**

Having a payment method attached does **not** mean random charges — Google
only bills usage that exceeds the free monthly quota, and only because the
attached method authorizes that overage to be billed automatically instead of
per-request. To make sure that never happens during development:

1. **Cap usage at the free tier — hard.** Left sidebar → **APIs & Services →
   Quotas & limits**. Filter to **Maps Embed API** and **Places API**, and set
   each daily/monthly request quota to a value at or below the free-tier limit
   (e.g. well under 10,000 Places requests/month). Once a quota is hit, Google
   simply rejects further requests — it cannot bill you for usage it refused.
2. **Add a budget alert as a backstop.** Left sidebar (top-level, not under
   APIs & Services) → **Billing → Budgets & alerts → Create budget**. Set the
   amount to **₹0** or **₹1** and add an email threshold at 0%/50%/100% — you
   get notified the moment any spend appears, even a few paisa.

Do both and this project is a genuinely $0 development setup — the quota cap
makes overage structurally impossible, and the budget alert catches anything
unexpected immediately.

---

### Step 5 — Razorpay (payments)

Razorpay collects the ₹499/month Pro subscription. This project is a
**portfolio piece, not a real business** — it stays in **Test Mode**
permanently. Test Mode gives you the full payments flow (checkout, signature
verification, webhooks) end-to-end without ever taking real money, and
without needing KYC, a live bank account, or a real website domain. There's
no "Go live" step to do later.

**5a — Create the account**

1. Open **https://razorpay.com** → **Sign up**.
2. Business type → **Individual**.
3. Use the **mode switch** (top of the dashboard) to select **Test Mode** — you
   can generate test keys and a test plan without adding a website or
   completing KYC. You never need to complete KYC or touch Live Mode for this
   project.

**5b — Get your API keys**

1. Left sidebar → **Account & Settings** (under **Website and app settings**)
   → **API Keys**.
2. Make sure the mode switch is on **Test Mode**, then click **Generate Key**.
3. Copy both:
   ```
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...        (shown once)
   ```

**5c — Create the subscription plan**

1. Left sidebar → **Subscriptions** (under **Payment Products**) → **Plans**
   → **+ New Plan**.
2. Fill in the **New Plan** form:
   - **Plan Name:** `ItineraryAI Pro`
   - **Plan Description:** _(optional, leave blank or add a short note)_
   - **Billing Frequency:** `Monthly`
   - **Billing Amount:** `499` — set the currency selector next to the amount
     field to `INR`
   - **Internal Notes:** _(optional)_
3. Click **Create Plan**. ⚠️ Plans can't be edited or deleted once created —
   double-check the amount and frequency first.
4. Open the created plan and copy its **Plan ID** (looks like `plan_AbCd...`).
5. Save it: `RAZORPAY_PLAN_ID=plan_...`

**5d — Generate a webhook secret** (you'll add the URL after deploy)

1. In a terminal run: `openssl rand -hex 32`
2. Copy the long random string. This is a secret **you** generate — Razorpay
   just stores it to sign/verify payloads, it doesn't create it for you.
3. Save it: `RAZORPAY_WEBHOOK_SECRET=...`

🧪 _Test card (test mode):_ `4111 1111 1111 1111`, any future expiry, any CVV,
OTP `1234`.

---

### Step 6 — Create your GitHub repository

1. **https://github.com** → **New repository**.
2. Name it `itineraryai`. Private is recommended.
3. **Do not** add a README/.gitignore/license — keep it empty.
4. **Create repository** and leave the page open (you'll use it in Phase 3).

---

## Phase 2 — Fill in your .env files

Both files already exist with all variable names present. Paste your collected
values in. (You can copy `.env.example` → `.env` / `.env.local` if you prefer.)

### `frontend/.env.local`

```bash
# Clerk — Step 3
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_VALUE
CLERK_SECRET_KEY=sk_test_YOUR_VALUE

# Clerk routing — leave exactly as-is
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Backend URL — localhost for local dev; change after Railway deploy
NEXT_PUBLIC_API_URL=http://localhost:8000

# Google — Step 4 (same key, two names)
NEXT_PUBLIC_GOOGLE_MAPS_KEY=AIza_YOUR_VALUE
GOOGLE_MAPS_KEY=AIza_YOUR_VALUE

# Razorpay — Step 5
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YOUR_VALUE
RAZORPAY_KEY_SECRET=YOUR_VALUE
RAZORPAY_WEBHOOK_SECRET=YOUR_VALUE
RAZORPAY_PLAN_ID=plan_YOUR_VALUE
```

### `backend/.env`

```bash
# Google Gemini — Step 1
GOOGLE_API_KEY=YOUR_VALUE

# Tavily — Step 2
TAVILY_API_KEY=tvly-YOUR_VALUE

# localhost for local dev; change after Vercel deploy
FRONTEND_URL=http://localhost:3000
```

---

## Test locally

Open two terminals.

**Terminal 1 — backend**

```bash
cd backend
python -m venv .venv
#  Windows:  .venv\Scripts\activate     macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**. You should see the landing page. Sign up, plan a
trip, and confirm the full flow works before deploying.

✅ Checklist: landing loads · sign-up works · destination autocomplete suggests
places · generating streams status lines · itinerary renders · (Pro) PDF
downloads and the map shows.

---

## Phase 3 — Push to GitHub

From the **project root** (`itineraryai/`):

```bash
git init
git add .
git commit -m "feat: initial build"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/itineraryai.git
git push -u origin main
```

> The `.gitignore` files already exclude `.env`, `node_modules`, `.next`, and
> `.venv`, so your secrets won't be committed. Double-check that no `.env` file
> appears in the push.

---

## Phase 4 — Deploy

### 4.1 — Backend → Railway

1. **https://railway.app** → sign in with GitHub.
2. **New Project → Deploy from GitHub repo** → pick `itineraryai`.
3. Set **Root Directory** to `backend`.
4. The first deploy may fail until env vars are added — that's expected.
5. Open the service → **Variables** tab → add:
   ```
   GOOGLE_API_KEY      = your Gemini key
   TAVILY_API_KEY      = your Tavily key
   FRONTEND_URL        = http://localhost:3000   (update after Vercel)
   PORT                = 8000
   ```
6. Railway auto-redeploys. Wait for **Active**.
7. **Settings → Networking → Generate Domain**. Copy the URL
   (e.g. `itineraryai-production.up.railway.app`) — this is your `RAILWAY_URL`.

> The included `backend/Procfile` already sets the start command
> (`uvicorn main:app --host 0.0.0.0 --port $PORT`).

### 4.2 — Frontend → Vercel

1. **https://vercel.com** → sign in with GitHub.
2. **Add New → Project** → import `itineraryai`.
3. Set **Root Directory** to `frontend` (Vercel auto-detects Next.js).
4. Under **Environment Variables**, add every variable from `frontend/.env.local`,
   with one change:
   ```
   NEXT_PUBLIC_API_URL = https://YOUR_RAILWAY_URL   (from 4.1, with https://)
   ```
5. **Deploy**. When it's green, copy your Vercel URL (e.g. `itineraryai.vercel.app`).

### 4.3 — Cross-update the two services

Now tell each service about the other:

- **Railway → Variables →** set `FRONTEND_URL` to your Vercel URL
  (`https://itineraryai.vercel.app`). It redeploys automatically.
- **Clerk → Domains →** add your Vercel domain and follow the verify prompts.
- **Razorpay → Account & Settings → Webhooks → + Add New Webhook:**
  - **URL:** `https://YOUR_VERCEL_URL/api/razorpay/webhook`
  - **Secret:** your `RAZORPAY_WEBHOOK_SECRET`
  - **Alert Email:** _(optional)_ an address to notify on webhook delivery failures
  - **Active Events:** tick `subscription.charged`, `subscription.cancelled`, `subscription.halted`
  - Click **Create Webhook**

### 4.4 — Final smoke test (production)

1. Open your Vercel URL in an incognito window.
2. Sign up → plan a trip → confirm the itinerary generates.
3. Try the PDF download.
4. Go to `/pricing` → **Upgrade to Pro** → pay with the test card
   (`4111 1111 1111 1111`, any future expiry, any CVV, OTP `1234`).
5. Confirm the dashboard shows **Pro** and that PDF/map/share are unlocked.

---

> 📌 **No "go live" phase.** Because this is a portfolio project rather than a
> real business, Razorpay stays in Test Mode forever — there's no KYC, no live
> keys, and no live plan to create. If you ever *did* want to accept real
> payments on a future project, the process is: complete Razorpay KYC, switch
> the dashboard mode switch to Live, generate live API keys and recreate the
> plan under Live Mode, then update the Vercel env vars and webhook to match —
> but that's out of scope here.

---

## Master env var reference

### `frontend/.env.local` (and Vercel env vars)

| Variable                              | Where to get it                  | Example                     |
| ------------------------------------- | -------------------------------- | --------------------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`   | Clerk → API Keys                 | `pk_test_abc...`            |
| `CLERK_SECRET_KEY`                    | Clerk → API Keys                 | `sk_test_abc...`            |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`       | hardcoded                        | `/sign-in`                  |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL`       | hardcoded                        | `/sign-up`                  |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | hardcoded                        | `/dashboard`                |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | hardcoded                        | `/dashboard`                |
| `NEXT_PUBLIC_API_URL`                 | localhost / Railway URL          | `https://...up.railway.app` |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY`         | Google Cloud → Credentials       | `AIza...`                   |
| `GOOGLE_MAPS_KEY`                     | same as above                    | `AIza...`                   |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`         | Razorpay → API Keys              | `rzp_test_...`              |
| `RAZORPAY_KEY_SECRET`                 | Razorpay → API Keys              | (secret)                    |
| `RAZORPAY_WEBHOOK_SECRET`             | `openssl rand -hex 32`           | 64-char hex                 |
| `RAZORPAY_PLAN_ID`                    | Razorpay → Subscriptions → Plans → New Plan | `plan_...`        |

### `backend/.env` (and Railway variables)

| Variable                | Where to get it                   | Example                          |
| ----------------------- | --------------------------------- | -------------------------------- |
| `GOOGLE_API_KEY`        | aistudio.google.com/apikey        | `AIza...` or `AQ....`            |
| `TAVILY_API_KEY`        | app.tavily.com                    | `tvly-...`                       |
| `FRONTEND_URL`          | localhost / Vercel URL            | `https://itineraryai.vercel.app` |
| `PORT` _(Railway only)_ | set to `8000`                     | `8000`                           |

---

## Troubleshooting

| Symptom                                                    | Fix                                                                                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Frontend builds but sign-in shows a placeholder**        | Clerk keys are empty. Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY`, then restart `npm run dev`.      |
| **"Could not generate… make sure the backend is running"** | The backend isn't reachable. Start it (`uvicorn main:app --port 8000`) and confirm `NEXT_PUBLIC_API_URL` matches.    |
| **Itinerary generates but places look generic**            | `TAVILY_API_KEY` and/or `GOOGLE_API_KEY` are missing — the backend used its offline fallback. Add the keys.          |
| **Autocomplete dropdown never appears**                    | `GOOGLE_MAPS_KEY` missing or **Places API** not enabled/restricted correctly (Step 4).                               |
| **Map shows "Add a Google Maps key"**                      | `NEXT_PUBLIC_GOOGLE_MAPS_KEY` missing or **Maps Embed API** not enabled. (Map is also Pro-gated.)                    |
| **CORS error in the browser console**                      | Set `FRONTEND_URL` on the backend to your exact frontend origin (no trailing slash).                                 |
| **Razorpay modal says "not configured"**                   | `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_PLAN_ID` missing.                                  |
| **Webhook returns "Invalid signature"**                    | The `RAZORPAY_WEBHOOK_SECRET` in your env must exactly match the secret entered in the Razorpay webhook settings.    |
| **Plan didn't upgrade after paying**                       | Check the `/api/razorpay/verify` response and that `CLERK_SECRET_KEY` is set (it writes the plan to Clerk metadata). |

---

Need the architecture overview, feature list, or tech stack? See **[README.md](README.md)**.

Powered by Google Gemini.
