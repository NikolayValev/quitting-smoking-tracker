"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { captureCraving } from "@/lib/analytics/posthog"
import { CravingRecord } from "@/components/craving-record"
import type { CravingTrigger } from "@/lib/cravings"
import { strategiesFor } from "@/lib/substance-content"
import type { Substance } from "@/lib/substances"
import { ChevronRight, CheckCircle2 } from "lucide-react"

/**
 * A plan for the moment a craving is tied to, and a place to record it.
 *
 * `initialStrategy` opens one plan straight away. Only the dev screens use it,
 * so the open state can be looked at without clicking.
 */
export function UrgeResistance({
  initialStrategy = null,
  substance = "cigarettes",
}: {
  initialStrategy?: string | null
  /** Whose plans to offer, and which quit a recorded craving belongs to. */
  substance?: Substance
}) {
  const copingStrategies = strategiesFor(substance)
  // Only cigarette plan ids go to analytics; see captureCraving.
  const signal = (id: string) => captureCraving(substance === "cigarettes" ? id : undefined)
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(initialStrategy)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])

  const back = () => {
    setSelectedStrategy(null)
    setCompletedSteps([])
  }

  const selectedStrategyData = copingStrategies.find((s) => s.id === selectedStrategy)

  const toggleStep = (index: number) => {
    if (completedSteps.includes(index)) {
      setCompletedSteps(completedSteps.filter((i) => i !== index))
    } else {
      setCompletedSteps([...completedSteps, index])
    }
  }

  if (selectedStrategy && selectedStrategyData) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>{selectedStrategyData.title}</CardTitle>
              <CardDescription>{selectedStrategyData.description}</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="shrink-0" onClick={back}>
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {selectedStrategyData.steps.map((step, index) => (
              <button
                key={index}
                onClick={() => toggleStep(index)}
                aria-pressed={completedSteps.includes(index)}
                className="flex w-full items-start gap-3 rounded-xl bg-background p-4 text-left transition-colors hover:bg-accent"
              >
                <div
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                    completedSteps.includes(index) ? "bg-primary border-primary" : "border-muted-foreground"
                  }`}
                >
                  {completedSteps.includes(index) && <CheckCircle2 className="h-4 w-4 text-primary-foreground" />}
                </div>
                <div className="flex-1">
                  <p className={completedSteps.includes(index) ? "line-through text-muted-foreground" : ""}>{step}</p>
                </div>
              </button>
            ))}
          </div>

          {completedSteps.length === selectedStrategyData.steps.length && (
            <div className="mt-6 rounded-xl bg-secondary p-4 text-center">
              <p className="text-lg font-bold">
                {substance === "cannabis"
                  ? "That one passed without using."
                  : "That one passed without a cigarette."}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Next time this moment comes round, it will be a little easier.</p>
            </div>
          )}

          <CravingRecord
            key={selectedStrategyData.id}
            substance={substance}
            trigger={selectedStrategyData.id as CravingTrigger}
          />
        </CardContent>
      </Card>
    )
  }

  if (selectedStrategy === "other") {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>Something else</CardTitle>
              <CardDescription>
                Breathe through it with the exercise above. It passes either way.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="shrink-0" onClick={back}>
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <CravingRecord key="other" substance={substance} trigger="other" />
        </CardContent>
      </Card>
    )
  }

  // No card and no heading of its own: the page already labels this section,
  // and wrapping bordered rows in a bordered card inside a bordered section put
  // three frames around a list of four links.
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {copingStrategies.map((strategy) => (
        <li key={strategy.id}>
          <button
            onClick={() => {
              // Reaching for a strategy is the craving signal. The id is
              // app-defined content, not anything the user wrote.
              signal(strategy.id)
              setSelectedStrategy(strategy.id)
            }}
            className="group flex h-full w-full items-center justify-between gap-4 rounded-2xl bg-card px-5 py-4 text-left transition-colors hover:bg-accent"
          >
            <span>
              <span className="block text-lg leading-snug font-bold tracking-tight">{strategy.title}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {strategy.description}
              </span>
            </span>
            <ChevronRight
              className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden
            />
          </button>
        </li>
      ))}
      <li>
        {/* Quieter than the plans: it has no plan, only the record. */}
        <button
          onClick={() => {
            signal("other")
            setSelectedStrategy("other")
          }}
          className="flex h-full min-h-11 items-center px-5 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Something else? Record it anyway
        </button>
      </li>
    </ul>
  )
}
