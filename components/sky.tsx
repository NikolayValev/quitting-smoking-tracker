import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const HILLS = {
  day: ["var(--hill-far)", "var(--hill-mid)", "var(--hill-near)"],
  dusk: ["var(--dusk-far)", "var(--dusk-hill)", "var(--dusk-near)"],
}

/**
 * Left, top in percent. Fixed, so server and client draw the same sky. Kept to
 * the right and shown from `lg` up, so none sits behind the text.
 */
const STARS = [
  [63, 38], [67, 12], [71, 27], [75, 44], [78, 9], [82, 33], [86, 47], [90, 14], [94, 36], [97, 22],
]

/** Days without after which the sky is fully clear: about how long withdrawal lasts. */
const DAYS_TO_CLEAR = 30

/** Stretched to the full width; the caller sets where it sits and how tall it is. */
export function Hills({ time = "day", className }: { time?: "day" | "dusk"; className?: string }) {
  const [far, mid, near] = HILLS[time]
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 240"
      preserveAspectRatio="none"
      className={cn("absolute inset-x-0 bottom-0 w-full", className)}
    >
      <path fill={far} d="M0 110C160 30 300 90 480 62S860-30 1200 88V240H0Z" />
      <path fill={mid} d="M0 156C240 104 460 176 700 126S1040 60 1200 132V240H0Z" />
      <path fill={near} d="M0 200C330 146 620 220 1200 168V240H0Z" />
    </svg>
  )
}

/**
 * The top of every screen: a sky with the page's headline in it.
 *
 * It means something as well as decorating. The horizon starts hazy and clears
 * over the first thirty days gone without, so the picture improves as the
 * person does. `clearDays` counts every such day logged, not the current
 * streak: a slip does not bring the haze back.
 *
 * Text goes above the horizon strip, where white passes AA in both themes. The
 * padding at the foot is what keeps it there.
 */
export function Sky({
  children,
  time = "day",
  clearDays,
  size = "tall",
  className,
}: {
  children: ReactNode
  time?: "day" | "dusk"
  /** Leave out where there is no history to show; the sky is then clear. */
  clearDays?: number
  /** Tall for a headline number or an invitation; short for a plain title. */
  size?: "tall" | "short"
  className?: string
}) {
  const haze = clearDays === undefined ? 0 : Math.max(0, 1 - clearDays / DAYS_TO_CLEAR)
  const short = size === "short"

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden text-white",
        time === "day" ? "sky-day" : "sky-dusk",
        short && "[--horizon:8rem]",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="hidden lg:dark:block">
          {STARS.map(([left, top]) => (
            <span
              key={left}
              className="absolute size-0.5 rounded-full bg-white/70"
              style={{ left: `${left}%`, top: `${top}%` }}
            />
          ))}
        </div>
        {time === "day" && (
          <div
            className={cn(
              "absolute right-[10%] rounded-full bg-sun sm:right-[14%]",
              short ? "bottom-20 size-12" : "bottom-40 size-16 sm:bottom-32 sm:size-28",
            )}
          />
        )}
        <Hills time={time} className={short ? "h-28" : "h-52"} />
        {haze > 0 && (
          <div
            data-haze
            className="absolute inset-x-0 bottom-0 h-52"
            style={{
              opacity: haze * 0.85,
              background:
                "linear-gradient(in oklab to top, var(--haze) 35%, color-mix(in oklab, var(--haze) 55%, transparent) 65%, transparent)",
            }}
          />
        )}
      </div>
      <div className={cn("shell", short ? "pt-8 pb-32 sm:pt-12" : "pt-8 pb-56 sm:pt-14")}>
        {children}
      </div>
    </div>
  )
}

/** The page below the sky, its top edge lapping over the hills. */
export function Ground({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="relative -mt-8 rounded-t-[2rem] bg-background">
      <div className={cn("shell pt-10 pb-16 sm:pt-12 sm:pb-24", className)}>{children}</div>
    </div>
  )
}

/** A whole screen of sky, for a single card or form: sign-in, errors, 404. */
export function SkyScreen({ children }: { children: ReactNode }) {
  return (
    <div className="sky-day relative isolate flex min-h-svh w-full items-center justify-center px-4 py-10">
      <Hills className="-z-10 h-40" />
      {children}
    </div>
  )
}
