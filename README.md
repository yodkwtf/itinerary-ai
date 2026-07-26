<div align="center">

![ItineraryAI](frontend/public/images/og-default.png)

# ItineraryAI

**Plan your perfect trip with AI — real places, real prices, day-by-day, built in seconds.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Gemini](https://img.shields.io/badge/Gemini-gemini--2.0--flash-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-EA580C)](#license)

</div>



## Overview

ItineraryAI turns a destination and a few preferences into a complete, realistic
travel plan. Instead of hallucinated hotels and restaurants, it searches the web
in real time and assembles a day-by-day itinerary with actual places, INR price
estimates, an interactive map, and a shareable PDF.

The generation runs as a transparent, **streamed** pipeline you can watch build
live in the browser:

> **1 · Extract** → Gemini turns your raw request into structured preferences
> **2 · Search** → three parallel Tavily web searches (hotels · restaurants · activities)
> **3 · Assemble** → Gemini builds the full itinerary from the real places found

If any external service is unavailable, the backend falls back gracefully so the
app keeps working.



## Features

- 🗺️ **Real places, not hallucinated** — live web search via Tavily
- 📅 **Day-by-day breakdown** — morning / afternoon / evening, meals, stay, tips per day
- 💸 **Budget-aware** — every cost estimated in INR with Indian number formatting
- ⚡ **Live streaming generation** — SSE status feed as the plan is built
- 🔎 **Location autocomplete** — Google Places typeahead with keyboard navigation
- 🧾 **PDF export** — polished, offline-ready itinerary via jsPDF *(Pro)*
- 🌍 **Interactive map** — embedded Google map of the destination *(Pro)*
- 🔗 **Shareable links** — copy a link to any itinerary *(Pro)*
- 🔐 **Auth** — email + Google sign-in via Clerk
- 💳 **Subscriptions** — ₹499/month Pro plan via Razorpay (subscribe · verify · webhook · cancel)
- 🆓 **Freemium gating** — 3 trips/month and 5-day trips on Free, unlimited on Pro
- 🎯 **Production SEO** — metadata, Open Graph + Twitter cards, sitemap, robots, manifest, favicons, JSON-LD



## Tech stack

| Layer | Tech |
|---|---|
| **Frontend** | Next.js 15 (App Router), TypeScript (strict), Tailwind CSS v3, lucide-react |
| **Auth** | Clerk (email + Google OAuth, plan stored in user metadata) |
| **Payments** | Razorpay Subscriptions (HMAC-verified routes + webhook) |
| **Maps** | Google Maps Embed API + Google Places Autocomplete |
| **PDF** | jsPDF (client-side) |
| **Backend** | Python · FastAPI · SSE (`sse-starlette`) |
| **AI** | LangChain + Google Gemini `gemini-2.0-flash` (`with_structured_output`) — free tier |
| **Search** | Tavily (3 parallel async searches) |
| **Deploy** | Vercel (frontend) · Railway (backend) |



## Project structure

```
itineraryai/
├── backend/                    # FastAPI app
│   ├── main.py                 # SSE pipeline, models, save/saved, fallbacks
│   ├── requirements.txt
│   ├── Procfile                # Railway start command
│   └── data/                   # saved itineraries (JSON per user)
└── frontend/                   # Next.js 15 app
    ├── app/
    │   ├── page.tsx            # landing
    │   ├── pricing/            # pricing + FAQ
    │   ├── sign-in, sign-up/   # Clerk auth
    │   ├── dashboard/          # shell, new-trip form, itinerary, trips, settings
    │   ├── api/                # places proxy, upgrade, razorpay/*
    │   ├── opengraph-image.tsx # dynamic OG/Twitter cards
    │   └── sitemap.ts
    ├── src/
    │   ├── components/         # Logo, DashboardShell, autocomplete, pricing, upgrade…
    │   ├── config/             # brand.ts, plans.ts
    │   ├── hooks/              # usePlan, useSavedTrips
    │   └── lib/                # types, format, storage, pdf, razorpay, clerk helpers
    ├── public/
    │   ├── favicon/            # all favicon sizes (generated)
    │   └── images/             # logo.png, og-default.png (generated)
    └── scripts/                # favicon + brand-image generators
```



## Quick start

> 📘 **First time? Read [GUIDE.md](GUIDE.md)** — a complete, click-by-click walkthrough of
> creating every account, getting each key, filling the `.env` files, and deploying.
> The steps below assume you already have your keys.

### 1. Backend

```bash
cd backend
python -m venv .venv
#  Windows:  .venv\Scripts\activate     macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then paste your keys into .env
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local    # then paste your keys into .env.local
npm run dev                   # http://localhost:3000
```

The favicon and brand images are committed, but you can regenerate them anytime:

```bash
node scripts/generate-favicons.mjs
node scripts/generate-brand-images.mjs
```

> The app is built to **compile and boot with empty placeholder env vars** — every
> external call is guarded — so you can run it before filling in keys and add them
> incrementally.



## Environment variables

**`backend/.env`**

| Variable | Description |
|---|---|
| `GOOGLE_API_KEY` | Gemini API key (AI generation) — free via [Google AI Studio](https://aistudio.google.com/apikey) |
| `TAVILY_API_KEY` | Tavily key (real-time place search) |
| `FRONTEND_URL` | Allowed CORS origin (e.g. `http://localhost:3000`) |

**`frontend/.env.local`**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Clerk auth keys |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` … `AFTER_SIGN_UP_URL` | Clerk routing (defaults provided) |
| `NEXT_PUBLIC_API_URL` | Backend base URL |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` / `GOOGLE_MAPS_KEY` | Same Google key — public (map) + server-side (Places proxy) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay API keys |
| `RAZORPAY_PLAN_ID` | Razorpay ₹499/month plan id |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook signing secret |

Full instructions for obtaining each value are in **[GUIDE.md](GUIDE.md)**.



## Freemium plans

| | Free | Pro — ₹499/mo |
|---|---|---|
| Itineraries / month | 3 | Unlimited |
| Max days / trip | 5 | 30 |
| AI generation | ✓ | ✓ |
| Location autocomplete | basic | ✓ |
| PDF export · Shareable links · Map view | ✗ | ✓ |
| Priority generation · Email support | ✗ | ✓ |

The active plan lives in Clerk `publicMetadata.plan` and is read everywhere via the
`usePlan()` hook. Razorpay payments activate Pro through signature-verified routes,
with a webhook handling renewals and cancellations.



## Deploy

- **Frontend → Vercel** (root directory `frontend`)
- **Backend → Railway** (root directory `backend`)

Step-by-step deployment and cross-updating the two services are covered in
**[GUIDE.md](GUIDE.md)**. This is a portfolio project, so Razorpay stays in
Test Mode permanently — no live payments involved.



## License

MIT. Built with [Google Gemini](https://ai.google.dev/).
