# CLAUDE.md — quitting-smoking-tracker (SmokeFree)

Next.js quit-tracking app. Clerk auth, Neon Postgres via Drizzle, Radix UI,
Vitest + Playwright. Package manager is **pnpm** (`pnpm@9.15.0`, `pnpm-lock.yaml`) — do not use npm.

## Commands

| Task | Command | Note |
|---|---|---|
| Dev | `pnpm dev` | |
| Test | `pnpm exec vitest run` | **Not `pnpm test`** — see below |
| Typecheck | `pnpm exec tsc --noEmit` | no `typecheck` script; CI runs it directly |
| Lint | `pnpm lint` | |
| Build | `pnpm build` | |
| Screens | `pnpm screens` | Playwright visual capture — see the `screen-review` skill |
| Migrations | `pnpm db:generate` then `pnpm db:migrate` | `db:migrate` reads `--env-file=.env` |
| Buddy round-trip | `pnpm verify:buddies` | Hits the real database; creates throwaway users and deletes them |

**`pnpm test` is bare `vitest`, which starts watch mode and hangs any unattended
run.** Use `pnpm exec vitest run`. CI works around this with `pnpm test -- --run`.

CI (`.github/workflows/ci.yml`) runs, in order: install `--frozen-lockfile`,
`pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm test -- --run`, `pnpm build`.

## Conventions

- Tickets, branches and commits follow the **`linear-ticket-flow`** skill (team `NIK`).
- Any visual change goes through the **`screen-review`** skill. The signed-in
  screens are behind both Clerk and the database; `/dev/<screen>` and
  `pnpm screens` are the only way to look at them.
- Analytics follows the **`posthog-analytics`** skill. This app is the only one
  handling health data, so its privacy posture is enforced in SDK config
  (`lib/analytics/posthog.ts`) rather than at call sites — no autocapture, no
  session recording, bucketed counts, identify by Clerk id only.
- `ingest` must stay **out** of the `middleware.ts` matcher (NIK-111).
- React Compiler rules are enforced (`react-hooks/purity`) — NIK-108 fixed a
  batch of set-state-in-effect violations; don't reintroduce them.

## Current state (2026-10-27)

**Direction: real users, not a portfolio demo** (decided 2026-10-27). See the note at
the top of `PRODUCTION_READINESS.md`; NIK-117 (production Clerk) is the gate.

**Visual direction: "Clear air"** (2026-12-26). Every screen opens on an illustrated
sky (`components/sky.tsx`) with a white sheet over its hills; the craving screen is
always at dusk. The horizon haze clears over the first 30 days gone without, and a
slip does not bring it back. Tokens are in `app/globals.css`: white text belongs
above the horizon strip only, where it passes AA. Type is Figtree. Phones get a
bottom tab bar (`components/tab-bar.tsx`, replacing the drawer) so craving help is
one tap away. Labels are Today, Journey, Craving, Buddies, Account; the routes did
not change. Red is for deleting only, so the SOS button is not red.

**Sponsors and signals** — migration `0006` adds `buddy_links.role`
(`buddy` | `sponsor`) and `buddy_signals`. A sponsor additionally sees
`lastSlipOn` and `slipDaysRecent` (`SponsorSummary`, key set asserted like the
buddy one), never cigarette counts or notes. Signals are fixed presets only, no free
text: an owner's "I'm struggling" goes to all active sponsors, and supporters send
encouragement. Delivery is in-app on `/buddies`, plus web push once VAPID keys are set (see below).
**Migrations `0000`–`0010` are applied to Neon** (2026-11-08; `0006` and `0007` had
already been applied). `pnpm verify:buddies` passes 28/28, sponsor cycle included.

## Todo (as of 2026-10-30)

Constraint: **no paid infrastructure.** Stay on free tiers (Vercel Hobby, Neon,
PostHog, Clerk free) and prefer approaches that need no vendor at all.

1. ~~**Apply `0006`–`0010` to Neon**~~ — done 2026-11-08 from the dev machine:
   `0008`–`0010` applied, 2 users and 5 check-ins intact, `pnpm verify:buddies` 28/28.
   It had a morning-only failure (a five-day streak read as three before midday UTC),
   fixed by logging six days.
2. ~~**Set the VAPID keys and `CRON_SECRET`**~~ — done: the VAPID pair was set
   2026-10-31, `CRON_SECRET` 2026-11-13, all Production-only, and production
   redeployed. **Do not rotate the VAPID keys**, since that drops every subscribed
   device. Without `CRON_SECRET` the reminder cron endpoint refuses every caller,
   Vercel included.
3. ~~**Look at the screens**~~ — done 2026-11-05, all 49 captures reviewed locally.
   Fixed what they showed: a slip zeroed money saved and cigarettes not smoked
   (now only the streak restarts), the `dashboard-slip` fixture had no "Log today",
   "Packs not bought" read "Of 20", and the sponsor line ended "in the last 30".
4. **NIK-117 → NIK-116**: one production Clerk instance on `nikolayvalev.com`,
   **shared by every app on a subdomain** (decided 2026-11-15), email sign-in only.
   The code side is done: deleting your data leaves the shared sign-in alone, and
   the sign-in card is relabelled SmokeFree in `ClerkThemeProvider`. Cutover steps
   are in `PRODUCTION_READINESS.md`. NIK-118 (Google) is deferred; it needs our own
   OAuth client first, since production instances cannot use Clerk's shared one.
5. **Try push on real phones**: Android Chrome, and iPhone after Add to Home
   Screen. None of it could be exercised in the cloud container.
6. ~~**Daily check-in reminder**~~ — built 2026-11-07, needs `0008` and `CRON_SECRET`.
   Toggle on `/account` (`components/checkin-reminder.tsx`), which also subscribes the
   device and stores the browser's time zone in `users.reminder_time_zone` (null = off).
   `vercel.json` runs `/api/cron/checkin-reminder` daily at 19:00 UTC: evening in
   Europe, afternoon in the Americas. Timing rules are pure in `lib/checkin-reminder.ts`
   (their local day, never 22:00–08:00 local, once per day via `users.reminded_on`).
   `api/cron` is outside the Clerk matcher; the route checks the bearer secret itself.
7. ~~**Craving log**~~ — built 2026-11-07, needs `0009`. Recorded at the end of each
   plan on `/wellness` (`components/craving-record.tsx`), plus "Something else" for
   `other`: trigger, strength 1–5, passed/smoked, and the browser's local hour. No
   free text. Triggers must match the `copingStrategies` and `cannabisStrategies`
   ids; a test checks the schema enum too. Patterns (`lib/cravings.ts`, `components/craving-patterns.tsx`) show on
   the journey page for the last 30 days. Never shared with buddies or sponsors;
   in the export (format 5) and in `deleteUserByClerkId`.
8. ~~**Cannabis support**~~ — built 2026-11-07, needs `0010`. `users.quitting` is
   `cigarettes` | `cannabis` | `both`, chosen first in onboarding and changeable on
   `/account`. Each substance is tracked separately: `smoke_logs.sessions` (times
   used) sits beside `cigarettes`, each null when that day did not record it (a
   check constraint requires one), with its own streak, withdrawal and savings
   (`sessions_per_day`, `price_per_session`; no guessed price, the dashboard asks
   for one). `lib/substances.ts` turns check-ins into per-substance series;
   cannabis content is in `lib/data/cannabis.ts` (DSM-5, Bahji 2020, Budney,
   Cochrane strength). **Supporters never learn the substance**: buddies and
   sponsors see one streak of days with nothing used (`combinedSeries`), and
   analytics gets totals and cigarette plan ids only. No cannabis health
   milestones, since that timeline is not established well enough to date.

**Installable app and push** (2026-10-30): `app/manifest.ts`, icons in `public/icon-*`,
`public/sw.js` (push only, deliberately no fetch handler or cache), migration
`0007` (`push_subscriptions`), `lib/push.ts` (server-only, uses `web-push` with our
own VAPID keys), `lib/push-messages.ts`, and the controls in
`components/notification-settings.tsx` on `/buddies`. An SOS and a cheer push to
the recipient's devices after the in-app signal is written, and a push failure
never fails the action. Notification text must stay lock-screen safe: no names,
nothing about smoking. A test enforces this.

**Cigarette-specific content** (2026-10-29): the app now targets cigarettes
explicitly. The withdrawal timeline is in `lib/withdrawal.ts` (shown on the
dashboard), trigger plans and tips are in `lib/data/wellness-tips.ts`, and the
support section with NRT, medication and quitlines is `components/quit-support.tsx`.
Claims are kept to NHS, smokefree.gov and Cochrane strength. Do not reintroduce
generic wellness filler or invented quote attributions.

### Earlier (2026-09-15)

**Buddies** shipped in `75688ce`: `app/buddies/`, `app/join/`, `lib/buddies.ts`,
`lib/milestones.ts`, migration `0003`. A buddy sees only a streak and milestone
count — `getSharedSummary` names its output fields rather than spreading a log
row, and a test asserts the exact key set. Do not widen it casually.

**Backfill and edit** shipped in `c799f9f`: migration `0004` adds `smoke_logs.log_date`
and makes a day unique per person. `createLog` upserts by day, so logging a day
twice replaces it.

**Onboarding and money** shipped in `addbbed` (NIK-121): migration `0005` adds the
baseline, pack price and currency. Savings use them and format with `Intl`.
`lib/user-settings.ts` must stay free of `@/db` — the settings form is a client
component and imports from it; the query lives in `lib/user-settings.server.ts`
behind `server-only`.

**Migrations 0003–0005 are applied to Neon** (verified 2026-09-15: `buddy_links`,
`log_date`, the settings columns and all three indexes present, 4 existing rows
intact). The buddy cycle passes 18/18 against the live database via
`pnpm verify:buddies`.
