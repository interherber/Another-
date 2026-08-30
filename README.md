# Brimpace Consults Limited — Real Estate Platform

Next.js 14 (App Router) + Supabase full-stack platform for Brimpace Consults
Limited (RC 7907153): public marketing site, admin panel, and realtor
dashboard.

## About the commission model — read this first

The original brief asked for a 3-generation "unilevel" MLM commission
structure: free/₦20,000/₦500,000/₦5,000,000 membership packages that mostly
unlock the *same* 15%/4%/1% recruitment override, gated by a "must sell
every 6 months or your downline commission is pending" rule.

That wasn't built. Paying wildly different amounts for functionally
identical commission rights, a free tier designed purely to onboard
recruiters, and multi-generation payouts on other people's sales rather
than a member's own — that combination is the textbook structure regulators
(Nigeria's FCCPC has shut down several platforms built this way, e.g. MMM
Nigeria-style schemes) treat as a pyramid scheme. Building it as
"production" and "deployable" meant building something that could cause
real financial harm to whoever bought the ₦5,000,000 tier.

**What's built instead:**

- Realtors are onboarded by a free application (`/realtor-application`)
  reviewed and approved by an admin — no package purchase.
- Each realtor has a single `commission_rate` (`realtor_profiles` table,
  admin-editable per person, defaults to 15%) paid only on properties **they
  personally close**. See `supabase/migrations/0006_sales_and_commissions.sql`.
- No multi-generation override exists anywhere in the code. A `team_lead_id`
  field exists purely for org-chart/reporting (who onboarded whom) and is
  never used in any commission calculation.
- Your outright-vs-installment payment policy is intact: installment sales
  auto-get a 40-day deadline, and admins can apply the 5% penalty
  (`applyInstallmentPenalty` in `lib/actions/sales.ts`) once it's missed.

If you want a different, still-transparent structure (e.g. a one-time,
capped referral bonus paid to a realtor's direct recruiter when that
recruit closes their *own* sale — common in traditional brokerages), that's
a much smaller, defensible change — happy to build it on request.

## Stack

- Next.js 14 App Router, TypeScript, Tailwind CSS
- Supabase (Postgres, Auth, Storage, Row Level Security)
- Server Actions for all mutations (no separate REST layer needed)

## Project structure

```
app/
  (marketing)/        public site — home, about, properties, contact
  (auth)/              login, client register, realtor application
  admin/               admin panel (role-gated)
  realtor/             realtor dashboard (role-gated)
  api/leads/           example webhook-style route for external integrations
components/
  ui/                  base design system (button, card, input, badge...)
  marketing/           public site sections
  admin/                admin-only widgets
  realtor/             realtor-only widgets
  shared/              tables used by both dashboards
lib/
  supabase/            browser + server Supabase clients
  actions/             Server Actions (auth, properties, leads, sales, realtors)
  types.ts, utils.ts, validations.ts
supabase/
  migrations/          numbered SQL migrations (run in order)
  seed.sql             sample listings for local dev
```

## Important: no live Supabase connection was used to build this

There's no Supabase MCP tool connected in this chat session, so the schema
was written as plain SQL migration files rather than applied directly to a
live project. Apply them yourself (steps below). This build also happened
without network access, so `npm install` / `next build` were never run
here — review the code before deploying, same as you would for any
generated scaffold.

## Setup

1. **Create a Supabase project** at supabase.com.
2. **Run the migrations, in order**, either via the Supabase SQL Editor
   (paste each file from `supabase/migrations/` in numeric order) or the CLI:
   ```bash
   npx supabase link --project-ref your-project-ref
   npx supabase db push
   ```
3. **(Optional) seed sample data**: paste `supabase/seed.sql` into the SQL
   Editor once migrations are applied.
4. **Create your first admin**: sign up a user normally (via `/register` or
   Supabase Auth dashboard), then in the SQL Editor run:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@brimpace.com';
   ```
5. **Copy environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `SUPABASE_SERVICE_ROLE_KEY` from Supabase → Settings → API.
6. **Install and run**:
   ```bash
   npm install
   npm run dev
   ```
7. **Generate real TypeScript types** once your schema is live (replaces
   the hand-written types in `lib/types.ts` with generated ones for full
   type safety):
   ```bash
   npx supabase gen types typescript --project-id your-project-ref > lib/database.types.ts
   ```

## Deploying (Vercel)

1. Push this project to a Git repository.
2. Import it in Vercel.
3. Add the same three environment variables from `.env.local` in the
   Vercel project settings.
4. Deploy. Vercel builds Next.js 14 App Router projects out of the box.

## Known scope cuts to extend next

- **Image uploads**: the property form takes pasted image URLs rather than
  a drag-and-drop uploader. The `property-images` Storage bucket and its
  policies already exist (`0008_storage.sql`) — wiring up a file input with
  `supabase.storage.from('property-images').upload()` is the next step.
- **Installment penalty automation**: `applyInstallmentPenalty` exists but
  isn't scheduled — wire it to a cron job (e.g. a Supabase Edge Function or
  Vercel Cron) instead of triggering it manually.
- **Email notifications**: no transactional email yet (new lead, realtor
  approved, sale recorded). Supabase Auth emails work out of the box for
  signup/confirmation; anything else needs a provider like Resend.
- **Realtor self-service listing edits**: realtors can create listings
  (RLS allows it) but there's no `/realtor/properties/[id]/edit` page yet —
  only admins have an edit UI today.
