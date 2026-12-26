import { BreathingExercise } from "@/components/breathing-exercise"
import { UrgeResistance } from "@/components/urge-resistance"
import { TipLibrary } from "@/components/tip-library"
import { RelaxationPreview } from "@/components/relaxation-preview"
import { Ground, Sky } from "@/components/sky"
import { Button } from "@/components/ui/button"
import { DailyTip } from "@/components/daily-tip"
import { MotivationalHero } from "@/components/motivational-hero"
import { QuitSupport } from "@/components/quit-support"
import type { WellnessTip } from "@/lib/data/wellness-tips"
import type { MotivationalQuote } from "@/lib/data/motivational-quotes"
import { tipsFor } from "@/lib/substance-content"
import { SUBSTANCE_COPY, tracked, type Quitting } from "@/lib/substances"

/**
 * The wellness screen.
 *
 * Ordered by what someone needs when they open it, which is almost always
 * mid-craving: the fact that this ends, then something to do with the minutes,
 * then alternatives, then reading matter.
 *
 * The three tools used to be tabs, so two thirds of the help was hidden behind
 * a choice nobody in that state wants to make. They are all on the page now, in
 * priority order. The tip library is the one thing folded away — it is
 * reference, not rescue, and open it was two-thirds of the page.
 *
 * Separate from the route so it can be rendered from fixtures with nobody
 * signed in; this screen cannot be designed without being looked at.
 */
export function WellnessView({
  quote,
  tip,
  openPlan,
  quitting = "cigarettes",
}: {
  quote: MotivationalQuote
  tip: WellnessTip
  /** Dev screens only: a craving plan to show already open. */
  openPlan?: string
  quitting?: Quitting
}) {
  const substances = tracked(quitting)
  const both = substances.length > 1
  return (
    <main>
      <Sky time="dusk" className="[&>.shell]:pb-20">
        <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-2">
          {/* The most useful sentence on the screen, and previously buried in
              the tip library: a craving is survivable and short. */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              {/* Five minutes is the nicotine figure. Cannabis cravings are not
                  timed that precisely, so that headline says only what is known. */}
              {quitting === "cigarettes"
                ? "A craving passes in about five minutes."
                : "A craving rises, peaks and passes."}
            </h1>
            <p className="mt-4 hidden text-lg lg:block">
              Breathe through it here, or pick a plan for the moment you are in.
            </p>
            <Button asChild size="lg" variant="sky" className="mt-6 hidden lg:inline-flex">
              <a href="#plans">Pick a plan</a>
            </Button>
          </div>
          <BreathingExercise />
        </div>
      </Sky>

      <Ground className="space-y-16">
        <section id="plans" className="scroll-mt-20">
          <h2 className="text-2xl font-bold tracking-tight">When does it usually hit?</h2>
          {substances.map((substance) => (
            <div key={substance} className="mt-5">
              {both && (
                <h3 className="mt-8 mb-3 text-lg font-bold">{SUBSTANCE_COPY[substance].name}</h3>
              )}
              <UrgeResistance substance={substance} initialStrategy={openPlan} />
            </div>
          ))}
        </section>

        {substances.map((substance) => (
          <QuitSupport key={substance} substance={substance} named={both} />
        ))}

        <section>
          <h2 className="text-2xl font-bold tracking-tight">Longer sessions</h2>
          <div className="mt-5">
            <RelaxationPreview />
          </div>
        </section>

        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <DailyTip tip={tip} />
          <MotivationalHero quote={quote} />
        </div>

        {/* Closed by default: useful to browse, useless to wade through when a
            craving is the reason you opened the app. */}
        <details className="group border-t border-border pt-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-primary [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Read all the tips</span>
            <span className="hidden group-open:inline">Hide the tips</span>
          </summary>
          <div className="mt-4">
            <TipLibrary tips={tipsFor(quitting)} />
          </div>
        </details>
      </Ground>
    </main>
  )
}
