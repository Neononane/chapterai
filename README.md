# ChapterAI — YouTube Chapter Generator

A micro-SaaS that auto-generates YouTube chapter timestamps using AI. Built with Next.js 14, OpenAI GPT-4o-mini, and Stripe.

**$9/month · Unlimited videos · Weekend-built**

---

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| AI | OpenAI GPT-4o-mini via `openai` npm |
| Transcripts | `youtube-transcript` (no API key needed) |
| Payments | Stripe Checkout (subscription) |
| Deploy | Vercel (free tier) |

---

## Quick Start

### 1. Clone & install

```bash
cd passive-income/tools/app-v1
npm install
```

### 2. Set environment variables

```bash
cp .env.example .env.local
```

Then fill in your keys in `.env.local`:

```env
OPENAI_API_KEY=sk-...
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### Getting your keys

**OpenAI API key**
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. GPT-4o-mini costs ~$0.15/1M tokens — a typical chapter generation uses ~2k tokens (~$0.0003 per video)

**Stripe keys**
1. Go to https://dashboard.stripe.com/apikeys
2. Copy both the **Secret key** and **Publishable key**
3. Use the `test_` versions for development

### 3. Run locally

```bash
npm run dev
```

Open http://localhost:3000

### 4. Set up Stripe webhooks (for production)

Install the Stripe CLI then run:

```bash
stripe listen --forward-to localhost:3000/api/webhook
```

Copy the `whsec_...` secret into your `.env.local` as `STRIPE_WEBHOOK_SECRET`.

---

## User Flow

```
Landing page (/)
   ↓  Click "Start for $9/mo"
POST /api/checkout  →  Creates Stripe Checkout session
   ↓  Stripe hosted checkout
GET /success?session_id=xxx
   ↓  Verifies payment, saves access to localStorage
/generate  (the actual tool)
   ↓  Paste URL → POST /api/chapters → chapters displayed
```

**Access control:** After a successful Stripe payment, the session is verified server-side and a JSON blob is stored in `localStorage`. The `/generate` page checks this on load. For a production app with more users, replace with Supabase Auth + a `customers` table keyed on `stripe_customer_id`.

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Then in your Vercel dashboard → Settings → Environment Variables, add all four env vars. After deploying, update `NEXT_PUBLIC_APP_URL` to your production URL (e.g. `https://chapterai.vercel.app`).

---

## Pricing & Unit Economics

| Metric | Value |
|---|---|
| Subscription price | $9/month |
| OpenAI cost per video | ~$0.0003 (GPT-4o-mini) |
| Stripe fee per charge | ~2.9% + $0.30 = ~$0.56 |
| Net per customer/mo | ~$8.44 |
| Break-even (infra) | ~3 customers |
| At 100 customers | ~$844/mo net |
| At 200 customers | ~$1,688/mo net |

Vercel free tier handles ~100 customers easily. Scale to Pro ($20/mo) when you hit 500+ active users.

---

## File Structure

```
app-v1/
├── app/
│   ├── layout.tsx              Root layout + metadata
│   ├── globals.css             Tailwind + custom styles
│   ├── page.tsx                Landing page (hero, pricing, FAQ)
│   ├── success/page.tsx        Post-payment confirmation
│   ├── generate/page.tsx       Main tool (access-gated)
│   └── api/
│       ├── checkout/route.ts   Creates Stripe Checkout session
│       ├── chapters/route.ts   Generates chapters via OpenAI
│       └── verify-session/     Validates Stripe session post-payment
├── lib/
│   ├── stripe.ts               Stripe client + plan constants
│   └── youtube.ts              Video ID extraction + transcript fetching
├── .env.example                Environment variable template
├── next.config.mjs
├── tailwind.config.ts
└── package.json
```

---

## Customisation

**Change the price:** Edit `PLAN.amount` in `lib/stripe.ts` (value is in cents — `900` = $9.00).

**Change the AI model:** Edit the `model` field in `app/api/chapters/route.ts`. `gpt-4o` gives slightly better chapters; `gpt-4o-mini` is 20x cheaper and good enough for most videos.

**Add a database:** Install `@supabase/supabase-js`, create a `customers` table `(stripe_customer_id, email, subscribed_at)`, and replace the localStorage check in `/generate` with a Supabase row lookup.

**Add a free trial:** In `app/api/checkout/route.ts`, add `subscription_data: { trial_period_days: 7 }` to the Stripe session.

---

## Validation Tips (before marketing)

- Post in r/NewTubers: "Would you pay $9/mo to auto-generate your video chapters?"
- DM 10 YouTubers you follow offering free beta access
- Search Product Hunt for "youtube chapters" — note competitors and their upvotes
- Set a goal: 5 paying customers before spending time on polish

---

*Built from [ChapterAI idea in ideas.md](../ideas.md) · Idea #1 of 5*
