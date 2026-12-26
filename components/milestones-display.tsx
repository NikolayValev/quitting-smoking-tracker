import { Check } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { milestoneDefinitions } from "@/lib/data/wellness-tips"
import { MILESTONE_THRESHOLDS } from "@/lib/milestones"
import { MilestoneTracker } from "@/components/milestone-tracker"

/** How many reached milestones to list before folding the rest away. */
const SHOWN = 3

/** Minutes to a single, roughly-worded unit: "3 months", "12 days", "5 hours". */
function humanise(minutes: number): string {
  const HOUR = 60
  const DAY = 24 * HOUR
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`
  if (minutes >= 365 * DAY) return plural(Math.round(minutes / (365 * DAY)), "year")
  // Days up to three months: "1 month" hid the difference between 44 days and 30.
  if (minutes >= 90 * DAY) return plural(Math.round(minutes / (30 * DAY)), "month")
  if (minutes >= DAY) return plural(Math.round(minutes / DAY), "day")
  if (minutes >= HOUR) return plural(Math.round(minutes / HOUR), "hour")
  return plural(Math.max(1, Math.round(minutes)), "minute")
}

/**
 * Health milestones, past and next.
 *
 * The previous version listed all thirteen as identical bordered cards, which
 * filled most of the dashboard with things the reader had already done and gave
 * the one they were working towards no more weight than the rest. Now the next
 * milestone is the only framed element, with progress since the last one, and
 * the reached ones are a quiet list underneath: the latest few, with the rest
 * folded away once there are many.
 *
 * `now` is a parameter rather than read from the clock so the screen can be
 * rendered at a fixed moment — otherwise every screenshot of it differs and it
 * cannot be checked.
 */
export function MilestonesDisplay({
  quitDate,
  now = new Date(),
  title = "Milestones",
}: {
  quitDate: Date
  now?: Date
  /** Named for cigarettes when the page also shows a cannabis quit. */
  title?: string
}) {
  const elapsed = Math.max(0, Math.floor((now.getTime() - quitDate.getTime()) / 60000))

  const reached = milestoneDefinitions.filter(
    (m) => elapsed >= (MILESTONE_THRESHOLDS[m.type] ?? Number.POSITIVE_INFINITY),
  )
  const next = milestoneDefinitions.find(
    (m) => elapsed < (MILESTONE_THRESHOLDS[m.type] ?? Number.POSITIVE_INFINITY),
  )

  // Progress runs from the previous milestone to the next, not from zero: at
  // eighteen months, "most of the way to five years" is both truer and more
  // encouraging than "a third of the way".
  const previousThreshold = reached.length
    ? MILESTONE_THRESHOLDS[reached[reached.length - 1].type]
    : 0
  const nextThreshold = next ? MILESTONE_THRESHOLDS[next.type] : 0
  const span = nextThreshold - previousThreshold
  const progress = next && span > 0
    ? Math.min(100, Math.max(0, ((elapsed - previousThreshold) / span) * 100))
    : 100

  // Newest first: the one just reached is the one worth seeing.
  const newestFirst = [...reached].reverse()
  const latest = newestFirst.slice(0, SHOWN)
  const earlier = newestFirst.slice(SHOWN)

  return (
    <section>
      <MilestoneTracker achieved={reached.map((m) => m.type)} />

      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="shrink-0 text-sm text-muted-foreground">
          {reached.length} of {milestoneDefinitions.length} reached
        </p>
      </div>

      {next ? (
        <div className="mt-4 rounded-2xl bg-card p-5">
          <h3 className="text-lg font-bold tracking-tight">Next: {next.label.toLowerCase()}</h3>
          <p className="mt-1 text-muted-foreground">{next.description}</p>
          <Progress
            value={progress}
            aria-label={`Progress to ${next.label.toLowerCase()}`}
            className="mt-4 h-2.5"
          />
          <p className="mt-2 text-sm font-medium">{humanise(nextThreshold - elapsed)} to go</p>
        </div>
      ) : (
        <p className="mt-4 text-lg">Every milestone reached. Nothing left to wait for.</p>
      )}

      {latest.length > 0 && <MilestoneList milestones={latest} />}
      {earlier.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center border-t border-border font-semibold text-primary [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Show {earlier.length} earlier</span>
            <span className="hidden group-open:inline">Hide earlier</span>
          </summary>
          <MilestoneList milestones={earlier} />
        </details>
      )}
    </section>
  )
}

function MilestoneList({ milestones }: { milestones: typeof milestoneDefinitions }) {
  return (
    <ul className="mt-4 divide-y divide-border group-open:mt-0">
      {milestones.map((milestone) => (
        <li key={milestone.type} className="flex gap-3 py-3">
          <Check className="mt-1 size-4 shrink-0 text-primary" strokeWidth={3} aria-hidden />
          <div>
            <p className="font-semibold">{milestone.label}</p>
            <p className="text-sm text-muted-foreground">{milestone.description}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
