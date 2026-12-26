import { withdrawalPhase } from "@/lib/withdrawal"
import type { Substance } from "@/lib/substances"

/**
 * What today of a quit usually feels like, under the streak.
 *
 * The first thing under the sky: context for the number above it. Its job is to make a hard day read as expected rather than as
 * failure.
 */
export function WithdrawalNote({
  smokeFreeDays,
  substance = "cigarettes",
  as: Heading = "h2",
}: {
  smokeFreeDays: number
  substance?: Substance
  /** An h3 when the page names each quit above its note. */
  as?: "h2" | "h3"
}) {
  const phase = withdrawalPhase(smokeFreeDays, substance)

  return (
    <section aria-label="What to expect">
      <Heading className="text-2xl font-bold tracking-tight">{phase.title}</Heading>
      <p className="mt-2 max-w-[62ch] text-lg text-muted-foreground">{phase.body}</p>
    </section>
  )
}
