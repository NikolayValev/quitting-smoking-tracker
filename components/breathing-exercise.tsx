"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"

type BreathingPhase = "inhale" | "hold" | "exhale" | "rest"

/**
 * 4-4-6-2. The long exhale is the active ingredient: a breath out longer than
 * the breath in is what shifts the nervous system out of fight-or-flight.
 *
 * `scale` drives the ring, so the visual is the instruction — the circle is
 * wide open while holding a full breath and small at the bottom of an exhale,
 * and someone can follow it without reading a word. It takes exactly as long
 * to grow or shrink as the breath does, for the same reason.
 */
const phaseConfig = {
  inhale: { duration: 4, next: "hold" as const, label: "Breathe in", scale: "scale-100" },
  hold: { duration: 4, next: "exhale" as const, label: "Hold", scale: "scale-100" },
  exhale: { duration: 6, next: "rest" as const, label: "Breathe out", scale: "scale-[0.72]" },
  rest: { duration: 2, next: "inhale" as const, label: "Rest", scale: "scale-[0.72]" },
}

const TOTAL_CYCLES = 5

export function BreathingExercise() {
  const [isActive, setIsActive] = useState(false)
  const [phase, setPhase] = useState<BreathingPhase>("inhale")
  const [countdown, setCountdown] = useState(4)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (!isActive) return

    // Everything happens inside the timer callback. The previous version let
    // the countdown reach 0 and then advanced the phase in the effect body,
    // which is a setState during render-commit and cost an extra render pass
    // per phase (react-hooks/set-state-in-effect). The 0 was never visible: it
    // was replaced in the immediately-following cascading render.
    const timer = setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1)
        return
      }

      const nextPhase = phaseConfig[phase].next
      setPhase(nextPhase)
      setCountdown(phaseConfig[nextPhase].duration)

      if (nextPhase === "inhale") {
        const completedCycles = cycle + 1
        if (completedCycles >= TOTAL_CYCLES) {
          setIsActive(false)
          setCycle(0)
        } else {
          setCycle(completedCycles)
        }
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown, isActive, phase, cycle])

  const handleStart = () => {
    setIsActive(true)
    setPhase("inhale")
    setCountdown(4)
    setCycle(0)
  }

  const handlePause = () => setIsActive(false)

  const handleReset = () => {
    setIsActive(false)
    setPhase("inhale")
    setCountdown(4)
    setCycle(0)
  }

  const current = phaseConfig[phase]
  const progress = ((current.duration - countdown) / current.duration) * 100

  // Expanded while breathing in and holding, contracted on the way out. At
  // rest it sits part open, so the first breath in has somewhere to grow to.
  const scale = isActive ? current.scale : "scale-[0.86]"

  return (
    <section aria-labelledby="breathing-title" className="flex flex-col items-center text-center">
      <h2 id="breathing-title" className="sr-only">
        Breathing exercise
      </h2>
      <p className="max-w-[36ch]">
        Four in, four held, six out. Five rounds, about ninety seconds.
      </p>

      <div className="relative mt-6 flex size-64 items-center justify-center sm:size-72">
        {/* The sun, which is the breath. Only it scales; the words stay put. */}
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full bg-dusk-sun/25 transition-transform ease-in-out motion-reduce:scale-100 motion-reduce:transition-none",
            scale,
          )}
          style={{ transitionDuration: `${current.duration}s` }}
        >
          <div className="absolute inset-[12%] rounded-full bg-dusk-sun" />
        </div>

        <div
          className="relative text-dusk-ink"
          role="timer"
          aria-live="polite"
          aria-label={`${current.label}, ${countdown} seconds remaining`}
        >
          <div className="text-7xl leading-none font-bold tracking-tight tabular-nums">
            {countdown}
          </div>
          <div className="mt-1 text-lg font-semibold">{current.label}</div>
        </div>
      </div>

      {/* Rounds as dots: the shape of the progress is readable at a glance,
          which a "Cycle 2 of 5" label is not when you are not reading. */}
      <div
        className="mt-6 flex h-6 items-center gap-2 rounded-full bg-dusk-ink px-3"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Round ${cycle + 1} of ${TOTAL_CYCLES}`}
      >
        {Array.from({ length: TOTAL_CYCLES }, (_, i) => (
          <span
            key={i}
            className={cn(
              "size-2 rounded-full transition-colors duration-500",
              i < cycle ? "bg-dusk-sun" : i === cycle && isActive ? "bg-dusk-sun/70" : "bg-white/30",
            )}
          />
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3">
        {!isActive ? (
          <Button onClick={handleStart} size="lg" variant="sky" aria-label="Start breathing exercise">
            <Play aria-hidden="true" />
            Start
          </Button>
        ) : (
          <Button onClick={handlePause} size="lg" variant="sky" aria-label="Pause breathing exercise">
            <Pause aria-hidden="true" />
            Pause
          </Button>
        )}
        <Button
          onClick={handleReset}
          size="lg"
          variant="sky-dark"
          aria-label="Reset breathing exercise"
        >
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
      </div>
      <a
        href="#plans"
        className="mt-3 flex min-h-11 items-center rounded-full bg-dusk-ink px-5 font-semibold lg:hidden"
      >
        Pick a plan for right now
      </a>
    </section>
  )
}
