import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Logo } from "@/components/logo"
import { Ground, Sky } from "@/components/sky"
import { WITHDRAWAL_PHASES } from "@/lib/withdrawal"
import { CalendarClock, Coffee, HeartHandshake, Moon, PiggyBank } from "lucide-react"

/** Four stretches of a cigarette quit, in the words the app itself uses. */
const TIMELINE = [
  { id: "peak", when: "Days two and three" },
  { id: "habit", when: "From day three" },
  { id: "week-two", when: "Week two" },
  { id: "just-one", when: "After a month" },
].map(({ id, when }) => ({
  id,
  when,
  title: WITHDRAWAL_PHASES.find((phase) => phase.id === id)?.title ?? "",
}))

/**
 * Each feature names something specific to what is being quit. The earlier
 * copy ("A reason to come back", "advice on health and motivation") could have
 * been on any wellness app, which is what made the page read as generic.
 * Cigarettes lead because most people arriving are quitting them; cannabis has
 * a feature of its own rather than a word added to each of the others.
 */
const features = [
  {
    icon: CalendarClock,
    title: "Know what day three feels like",
    body: "Withdrawal peaks in the first three days and fades over about a month. The app tells you what is normal for the day you are on, so a bad afternoon reads as expected rather than as failure.",
  },
  {
    icon: Coffee,
    title: "A plan for the cigarettes you never think about",
    body: "The first one of the morning, the one with coffee, after meals, in the car, with a drink. Each gets a short, specific plan, and a breathing timer for when it hits anyway.",
  },
  {
    icon: PiggyBank,
    title: "What the packs were costing you",
    body: "Set your pack price in your own currency and watch what you keep add up. Health milestones, from twenty minutes to ten years, mark themselves off.",
  },
  {
    icon: Moon,
    title: "Cannabis too, on its own terms",
    body: "Quitting cannabis, or both? Its withdrawal runs on a different clock: the worst of it in the first week, and sleep the last thing to recover. It gets its own notes, its own plans for evenings and bedtime, and a streak of its own.",
  },
  {
    icon: HeartHandshake,
    title: "Someone in your corner",
    body: "Invite a buddy to follow your streak, or a sponsor who sees when you slip and is the one you reach with a single tap when it gets hard.",
  },
]

export default function HomePage() {
  const [first, ...rest] = features

  return (
    <div className="min-h-svh bg-background">
      <header className="bg-sky-top text-white">
        <div className="shell flex h-16 items-center justify-between sm:h-20 [--ring:white]">
          <Logo />
          <div className="flex items-center gap-1">
            <Link
              href="/demo"
              className="hidden min-h-11 items-center rounded-full px-4 font-semibold transition-colors hover:bg-white/15 sm:flex"
            >
              See a demo
            </Link>
            <Button variant="sky" asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <Sky className="[--ring:white]">
          <h1 className="max-w-[14ch] text-5xl leading-none font-bold tracking-tighter sm:text-7xl lg:text-8xl">
            Quitting is a lot of small days. This counts them.
          </h1>
          <p className="mt-6 max-w-[48ch] text-lg sm:text-xl">
            For cigarettes, cannabis, or both. Log a check-in a day, know what withdrawal
            will feel like before it arrives, and have a plan for the coffee, the car and
            the drink after work.
          </p>
          {/* The sample journey leads. Most people arriving here are looking
              rather than quitting, and it is the screen worth showing them —
              a real ninety-day history, no account required. */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" variant="sky" asChild>
              <Link href="/demo">See a sample journey</Link>
            </Button>
            <Button size="lg" variant="sky-dark" asChild>
              <Link href="/sign-up">Create an account</Link>
            </Button>
          </div>
        </Sky>

        <Ground>
          {/* The first feature shows itself: these are the app's own notes for
              each stretch of a quit, not a description of them. */}
          <section>
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{first.title}</h2>
            <p className="mt-4 max-w-[62ch] text-lg text-muted-foreground">{first.body}</p>
            <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
              {TIMELINE.map(({ id, when, title }) => (
                <li key={id} className="border-t-4 border-primary pt-3">
                  <p className="text-sm font-medium text-muted-foreground">{when}</p>
                  <p className="mt-1 text-lg leading-snug font-bold">{title}</p>
                </li>
              ))}
            </ol>
          </section>

          <ul className="mt-20 grid gap-x-16 gap-y-12 sm:grid-cols-2">
            {rest.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon className="size-7 text-primary" aria-hidden />
                <h2 className="mt-3 text-2xl font-bold tracking-tight">{title}</h2>
                <p className="mt-2 max-w-[58ch] text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </Ground>
      </main>

      <footer className="border-t border-border">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 py-4 text-muted-foreground">
          <span>© {new Date().getFullYear()} SmokeFree</span>
          <div className="flex gap-6">
            <Link href="/privacy" className="flex min-h-11 items-center hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="flex min-h-11 items-center hover:text-foreground">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
