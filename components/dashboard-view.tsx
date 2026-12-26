import type { ReactNode } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MilestonesDisplay } from "@/components/milestones-display"
import { DailyTip } from "@/components/daily-tip"
import { WithdrawalNote } from "@/components/withdrawal-note"
import { Ground, Sky } from "@/components/sky"
import { deriveDashboardStats, type DashboardStats } from "@/lib/dashboard-stats"
import type { WellnessTip } from "@/lib/data/wellness-tips"
import { preparationFor } from "@/lib/substance-content"
import {
  SUBSTANCE_COPY,
  combinedSeries,
  seriesFor,
  tracked,
  type CheckIn,
  type Substance,
} from "@/lib/substances"
import {
  DEFAULT_CIGARETTES_PER_PACK,
  EMPTY_SETTINGS,
  formatMoney,
  toStatsSettings,
  type UserSettings,
} from "@/lib/user-settings"

const link = "font-semibold text-primary underline underline-offset-4"
/** On the sky, where the page's link colour would disappear. */
const skyLink = "font-semibold underline underline-offset-4"

/** What a slip usually comes from, in the words of each substance. */
const SLIP_COPY: Record<Substance, ReactNode> = {
  cigarettes: (
    <>
      Your last check-in had cigarettes in it. Make the next one a zero, and think
      about what set this one off: a drink, a bad day, someone offering. The{" "}
      <Link href="/wellness" className={skyLink}>
        trigger plans
      </Link>{" "}
      cover the usual ones.
    </>
  ),
  cannabis: (
    <>
      Your last check-in had cannabis in it. Make the next one a zero, and think
      about what set this one off: an empty evening, a friend offering, a bad
      night&rsquo;s sleep. The{" "}
      <Link href="/wellness" className={skyLink}>
        trigger plans
      </Link>{" "}
      cover the usual ones.
    </>
  ),
}

/**
 * The Today screen, given the check-ins.
 *
 * Separate from the route so it can be rendered from fixtures — with no
 * database and nobody signed in — which is the only way to look at this screen
 * while working on it. The route keeps auth and fetching.
 *
 * The streak is the headline, alone in the sky, and everything derived from it
 * sits on the ground below. Someone quitting both gets two numbers and two sets
 * of notes: they are separate quits, a slip with one does not restart the
 * other, and each has its own withdrawal on its own clock.
 */
export function DashboardView({
  checkIns,
  tip,
  now,
  settings = EMPTY_SETTINGS,
  action,
}: {
  checkIns: CheckIn[]
  /** The "log today" control. Supplied by the route so this stays renderable
   *  from fixtures, and so the control opens a dialog rather than navigating. */
  action?: ReactNode
  /** The day's wellness tip. Optional so the empty state need not pick one. */
  tip?: WellnessTip
  now?: Date
  settings?: UserSettings
}) {
  const substances = tracked(settings.quitting)

  if (checkIns.length === 0) {
    // Before the first check-in is when preparation pays off most. These are
    // the steps stop-smoking services suggest, not a generic "ready to start".
    return (
      <main>
        <Sky clearDays={0}>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Before your quit day</h1>
          <p className="mt-4 max-w-[44ch] text-lg">
            A few things done beforehand make the first week much easier.
          </p>
          <Button asChild size="lg" variant="sky" className="mt-6">
            <Link href="/onboarding">Log your first day</Link>
          </Button>
        </Sky>
        <Ground>
          <ol className="max-w-[60ch] list-decimal space-y-4 pl-6 text-lg marker:font-bold marker:text-primary">
            {preparationFor(settings.quitting).map((step) => (
              <li key={step} className="pl-2">
                {step}
              </li>
            ))}
            <li className="pl-2">
              <Link href="/wellness" className={link}>
                Read the plans for your usual triggers
              </Link>
              , so the first one is not a surprise.
            </li>
          </ol>
        </Ground>
      </main>
    )
  }

  const single = substances.length === 1
  const quits = substances.map((substance) => {
    const logs = seriesFor(checkIns, substance)
    return {
      substance,
      stats: logs.length > 0 ? deriveDashboardStats(logs, now, toStatsSettings(settings, substance)) : null,
    }
  })

  // Health milestones are for cigarettes only. What recovers after stopping
  // cannabis, and when, is not established well enough to put dates on.
  const milestonesFrom =
    quits.find((q) => q.substance === "cigarettes")?.stats?.quitDate ?? null

  // Days gone without, whether or not the streak survived. Someone who checks
  // in weekly has a longer streak than they have check-ins.
  const cleanDays = combinedSeries(checkIns).filter((log) => log.count === 0).length
  const clearDays = Math.max(cleanDays, ...quits.map((q) => q.stats?.smokeFreeDays ?? 0))

  return (
    <main>
      <Sky clearDays={clearDays}>
        {!single && <h1 className="sr-only">Your progress</h1>}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-8">
          <div className={single ? undefined : "grid gap-x-16 gap-y-8 sm:grid-cols-2"}>
            {quits.map(({ substance, stats }) => (
              <Streak key={substance} substance={substance} stats={stats} named={!single} />
            ))}
          </div>
          {action}
        </div>
      </Sky>

      <Ground className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="space-y-14">
          {quits.map(
            ({ substance, stats }) =>
              stats && (
                <QuitDetails
                  key={substance}
                  substance={substance}
                  stats={stats}
                  settings={settings}
                  named={!single}
                />
              ),
          )}
          {milestonesFrom && tip && <DailyTip tip={tip} />}
        </div>

        {milestonesFrom ? (
          <MilestonesDisplay
            quitDate={milestonesFrom}
            now={now}
            title={single ? "Milestones" : "Since your last cigarette"}
          />
        ) : (
          tip && <DailyTip tip={tip} />
        )}
      </Ground>
    </main>
  )
}

/** One quit's headline, in the sky: its streak, or what to do after a slip. */
function Streak({
  substance,
  stats,
  named,
}: {
  substance: Substance
  stats: DashboardStats | null
  /** Whether there is more than one, so each has to say which it is. Its
   *  headline is then an h2 under the page's own h1. */
  named: boolean
}) {
  const Headline = named ? "h2" : "h1"
  const copy = SUBSTANCE_COPY[substance]

  if (!stats) {
    // Just added to the quit: nothing has been recorded for it yet.
    return (
      <div>
        <Headline className="text-3xl font-bold tracking-tight">{copy.name}</Headline>
        <p className="mt-2 max-w-[36ch]">
          Nothing recorded yet. Your next check-in asks about it, and the streak starts
          from there.
        </p>
      </div>
    )
  }

  const { quitDate, smokeFreeDays, smokeFreeHours } = stats
  if (!quitDate) {
    // Most people who stop for good have slipped along the way; what matters
    // is the next day, and knowing what set this one off.
    return (
      <div>
        <Headline className="text-4xl font-bold tracking-tight sm:text-5xl">
          {named ? `${copy.name}: a slip, not the end` : "A slip, not the end"}
        </Headline>
        <p className="mt-4 max-w-[52ch] text-lg">{SLIP_COPY[substance]}</p>
      </div>
    )
  }

  return (
    <div>
      <Headline>
        <span
          className={
            named
              ? "block text-7xl leading-none font-bold tracking-tighter sm:text-8xl"
              : "block text-8xl leading-none font-bold tracking-tighter sm:text-[10rem] sm:leading-[0.85]"
          }
        >
          {smokeFreeDays.toLocaleString("en-GB")}
        </span>{" "}
        <span className="mt-3 block text-2xl font-semibold tracking-tight">
          {smokeFreeDays === 1 ? "day" : "days"} {copy.free}
        </span>
      </Headline>
      {smokeFreeHours > 0 && (
        <p className="mt-1 text-lg">
          and {smokeFreeHours} {smokeFreeHours === 1 ? "hour" : "hours"}
        </p>
      )}
    </div>
  )
}

/** What to expect today from one quit, and what it has saved. */
function QuitDetails({
  substance,
  stats,
  settings,
  named,
}: {
  substance: Substance
  stats: DashboardStats
  settings: UserSettings
  named: boolean
}) {
  const copy = SUBSTANCE_COPY[substance]
  const perPack = settings.cigarettesPerPack || DEFAULT_CIGARETTES_PER_PACK
  const rate =
    substance === "cannabis"
      ? `${stats.baselinePerDay} ${copy.unit(stats.baselinePerDay)} a day`
      : `${stats.baselinePerDay} a day`

  return (
    <section>
      {named && <h2 className="mb-4 text-3xl font-bold tracking-tight">{copy.name}</h2>}
      {stats.quitDate && (
        <WithdrawalNote
          smokeFreeDays={stats.smokeFreeDays}
          substance={substance}
          as={named ? "h3" : "h2"}
        />
      )}

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
        {stats.moneySaved === null ? (
          // No price, and none worth guessing: ask rather than invent one.
          <Stat
            label="Money saved"
            value="—"
            note={
              <Link href="/account" className={link}>
                Add what a session cost
              </Link>
            }
          />
        ) : (
          <Stat
            label="Money saved"
            value={formatMoney(stats.moneySaved, settings.currency)}
            note={`Based on ${rate}`}
          />
        )}
        <Stat
          label={copy.notUsed}
          value={stats.notUsed.toLocaleString("en-GB")}
          note={stats.moneySaved === null ? `Based on ${rate}` : "Since your quit day"}
        />
        {substance === "cigarettes" && (
          <Stat
            label="Packs not bought"
            value={Math.floor(stats.notUsed / perPack).toLocaleString("en-GB")}
            note={`At ${perPack} to a pack`}
          />
        )}
      </dl>
    </section>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note: ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="mt-1 text-3xl font-bold tracking-tight">{value}</dd>
      <dd className="mt-1 text-sm text-muted-foreground">{note}</dd>
    </div>
  )
}
