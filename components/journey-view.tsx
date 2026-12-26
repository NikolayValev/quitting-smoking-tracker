import type { ReactNode } from "react"
import { CheckCircle2 } from "lucide-react"
import { JourneyChart, type JourneyPoint } from "@/components/journey-chart"
import { Ground, Sky } from "@/components/sky"
import { CheckInActions } from "@/components/check-in-actions"
import { deriveDashboardStats } from "@/lib/dashboard-stats"
import { cn } from "@/lib/utils"
import {
  COUNT_FIELD,
  SUBSTANCE_COPY,
  combinedSeries,
  countFor,
  describeCheckIn,
  streakLabel,
  tracked,
  type CheckIn,
  type Quitting,
} from "@/lib/substances"

export type JourneyEntry = CheckIn

/** Nothing used, by any count the day recorded. */
const isClean = (entry: JourneyEntry) => (entry.cigarettes ?? 0) + (entry.sessions ?? 0) === 0

type Row =
  | { kind: "entry"; entry: JourneyEntry }
  | { kind: "run"; count: number; from: Date; to: Date }

/**
 * Collapses unbroken runs of unremarked smoke-free days into one row.
 *
 * Forty-six consecutive lines reading "Smoke-free" is not a log, it is
 * wallpaper — and it buries the days that actually differ. A day carrying a
 * note always survives as its own row, so nothing anyone wrote is lost.
 */
function toRows(entries: JourneyEntry[]): Row[] {
  const rows: Row[] = []

  for (const entry of entries) {
    const plain = isClean(entry) && !entry.note
    const last = rows[rows.length - 1]

    if (plain && last?.kind === "run") {
      last.count += 1
      last.from = new Date(entry.ts)
      continue
    }
    if (plain) {
      rows.push({ kind: "run", count: 1, from: new Date(entry.ts), to: new Date(entry.ts) })
      continue
    }
    rows.push({ kind: "entry", entry })
  }

  // A run of one says nothing a plain row does not.
  return rows.map((row) =>
    row.kind === "run" && row.count === 1
      ? {
          kind: "entry" as const,
          entry: entries.find((e) => new Date(e.ts).getTime() === row.to.getTime())!,
        }
      : row,
  )
}

/** Rows to list before folding the rest away. */
const SHOWN = 8

const shortDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })

const longDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

/**
 * A whole quitting history: the streak, the curve, and every check-in.
 *
 * Shared by /demo and the signed-in journey. They were separate copies of the
 * same screen, which is why only one of them got fixed — the demo lost its
 * nested scroller and gained the chart while the real one, which nobody could
 * see, kept both faults.
 *
 * Entries arrive newest first, the order getLogs returns.
 */
export function JourneyView({
  entries,
  intro,
  action,
  now,
  editable = false,
  cravings,
  quitting = "cigarettes",
  children,
}: {
  entries: JourneyEntry[]
  /** Which counts the history is read for. */
  quitting?: Quitting
  intro?: ReactNode
  action?: ReactNode
  now?: Date
  /** Whether these entries belong to the person reading them. The demo shows
   *  the same list to a stranger and must stay read-only. */
  editable?: boolean
  /** Craving patterns, placed above the check-in list so a long history does
   *  not bury them. Left out on the demo, which has no cravings to show. */
  cravings?: ReactNode
  /** Rendered after the check-ins, for whatever the page wants to add. */
  children?: ReactNode
}) {
  // One streak across everything being quit: a day is clean only when
  // nothing was used. The dashboard is where each substance has its own.
  const stats = deriveDashboardStats(combinedSeries(entries), now)
  const label = streakLabel(quitting)
  const substances = tracked(quitting)
  const at = (e: JourneyEntry) => new Date(e.ts)

  // The chart reads left to right in time; the list reads newest first, which
  // is what a log is for.
  const chartData: JourneyPoint[] = [...entries]
    .sort((a, b) => at(a).getTime() - at(b).getTime())
    .map((e) => {
      const point: JourneyPoint = { t: at(e).getTime() }
      for (const substance of substances) {
        const count = countFor(e, substance)
        if (count !== null) point[COUNT_FIELD[substance]] = count
      }
      return point
    })

  const peaks = substances.map((substance) => ({
    substance,
    peak: Math.max(...entries.map((e) => countFor(e, substance) ?? 0), 0),
  }))
  const started = at(entries[entries.length - 1])

  const rows = toRows(entries)
  const cleanDays = entries.filter(isClean).length

  // The page container lives here rather than in each route: it was duplicated
  // in two callers and the preview, and the preview had it wrong.
  return (
    <main>
      <Sky clearDays={Math.max(cleanDays, stats.smokeFreeDays)}>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <h1 className="flex flex-wrap items-baseline gap-x-4">
              <span className="text-7xl leading-none font-bold tracking-tighter sm:text-8xl">
                {stats.smokeFreeDays > 0 ? stats.smokeFreeDays.toLocaleString("en-GB") : "—"}
              </span>
              <span className="text-2xl font-semibold tracking-tight">days {label}</span>
            </h1>
            {intro && <div className="mt-4 max-w-[48ch] text-lg">{intro}</div>}
          </div>
          {action}
        </div>
      </Sky>

      <Ground>
        <section>
          <h2 className="text-2xl font-bold tracking-tight">
            {quitting === "both"
              ? "Cigarettes, and times using cannabis, each day"
              : quitting === "cannabis"
                ? "Times using cannabis a day"
                : "Cigarettes a day"}
          </h2>
          <div className="mt-5">
            <JourneyChart
              data={chartData}
              series={substances.map((s) => COUNT_FIELD[s])}
              quitAt={stats.quitDate ? stats.quitDate.getTime() : null}
              quitLabel={quitting === "both" ? "Streak starts" : `First ${label} day`}
            />
          </div>
        </section>

        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
          <div>
            <dt className="text-sm font-medium">Started</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight">{longDate(started)}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">Check-ins</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight">{entries.length}</dd>
          </div>
          {peaks.map(({ substance, peak }) => (
            <div key={substance}>
              <dt className="text-sm font-medium">
                {substances.length > 1 ? `Most in a day, ${SUBSTANCE_COPY[substance].name.toLowerCase()}` : "Most in a day"}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight">{peak}</dd>
            </div>
          ))}
        </dl>

        {/* Cravings come first in the source, so on a phone a long history does
            not bury them; on a wide screen they sit beside it. */}
        <div className={cn("mt-14 grid gap-x-16 gap-y-14", cravings && "lg:grid-cols-[minmax(0,1fr)_25rem]")}>
          {cravings && <div className="space-y-14 lg:order-last">{cravings}</div>}

          <section>
            <h2 className="text-2xl font-bold tracking-tight">Check-ins</h2>
            <CheckInList
              rows={rows.slice(0, SHOWN)}
              label={label}
              quitting={quitting}
              quitDate={stats.quitDate}
              editable={editable}
            />
            {rows.length > SHOWN && (
              <details className="group">
                <summary className="mt-4 flex min-h-11 cursor-pointer list-none items-center font-semibold text-primary [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Show {rows.length - SHOWN} earlier</span>
                  <span className="hidden group-open:inline">Hide earlier</span>
                </summary>
                <CheckInList
                  rows={rows.slice(SHOWN)}
                  label={label}
                  quitting={quitting}
                  quitDate={stats.quitDate}
                  editable={editable}
                />
              </details>
            )}
          </section>
        </div>

        {children}
      </Ground>
    </main>
  )
}

/**
 * Check-ins on a continuous spine, newest first. The page scrolls, not the
 * list: a fixed-height scroller here once put a second scrollbar inside the
 * page, which is awkward on a phone.
 */
function CheckInList({
  rows,
  label,
  quitting,
  quitDate,
  editable,
}: {
  rows: Row[]
  label: string
  quitting: Quitting
  quitDate: Date | null
  editable: boolean
}) {
  return (
        <ol className="mt-5">
          {rows.map((row, i, all) => {
            const isLast = i === all.length - 1
            const spine = !isLast && (
              <span aria-hidden className="absolute top-6 left-[7px] h-[calc(100%-1rem)] w-0.5 bg-border" />
            )

            if (row.kind === "run") {
              return (
                <li
                  key={`run-${row.to.getTime()}`}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {spine}
                  <Dot clean />
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold">
                      {row.count} days {label}
                    </span>
                    <p className="mt-0.5 text-sm tabular-nums text-muted-foreground">
                      {shortDate(row.from)} &ndash; {shortDate(row.to)}
                    </p>
                  </div>
                </li>
              )
            }

            const { entry } = row
            const date = new Date(entry.ts)
            const clean = isClean(entry)
            const isQuitDay =
              quitDate !== null && date.getTime() === quitDate.getTime()

            return (
              <li key={entry.id} className="relative flex gap-4 pb-6 last:pb-0">
                {spine}
                <Dot clean={clean} />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold">
                      {describeCheckIn(entry, quitting)}
                    </span>
                    <time
                      dateTime={date.toISOString()}
                      className="text-sm tabular-nums text-muted-foreground"
                    >
                      {shortDate(date)}
                    </time>
                    {isQuitDay && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        Quit day
                      </span>
                    )}
                  </div>
                  {entry.note && (
                    <p className="mt-1 max-w-[62ch] text-muted-foreground">
                      {entry.note}
                    </p>
                  )}
                </div>

                {editable && (
                  <CheckInActions
                    id={entry.id}
                    date={shortDate(date)}
                    cigarettes={entry.cigarettes}
                    sessions={entry.sessions}
                    note={entry.note ?? null}
                    quitting={quitting}
                  />
                )}
              </li>
            )
          })}
        </ol>
  )
}

/** Both kinds take the same width, so the text beside them shares one edge. */
function Dot({ clean = false }: { clean?: boolean }) {
  return (
    <span aria-hidden className="relative mt-1.5 flex size-4 shrink-0 items-center justify-center">
      <span className={clean ? "size-4 rounded-full bg-primary" : "size-2.5 rounded-full bg-input"} />
    </span>
  )
}
