"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TipCategory } from "@/components/tip-category"
import { wellnessTips, type WellnessTip } from "@/lib/data/wellness-tips"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function TipLibrary({ tips = wellnessTips }: { tips?: WellnessTip[] }) {
  const [selectedTip, setSelectedTip] = useState<WellnessTip | null>(null)

  const categories = ["all", "health", "motivation", "coping", "financial", "lifestyle"] as const

  const getCategoryLabel = (category: string) => {
    return category.charAt(0).toUpperCase() + category.slice(1)
  }

  if (selectedTip) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <TipCategory category={selectedTip.category} />
              <CardTitle className="text-2xl">{selectedTip.title}</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedTip(null)}>
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-base leading-relaxed">{selectedTip.longDescription || selectedTip.description}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All the tips</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="flex w-full overflow-x-auto h-auto [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category} className="h-11 flex-none px-4">
                {getCategoryLabel(category)}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((category) => (
            <TabsContent key={category} value={category} className="mt-4 space-y-3">
              {tips
                .filter((tip) => category === "all" || tip.category === category)
                .map((tip) => (
                  <button
                    key={tip.id}
                    onClick={() => setSelectedTip(tip)}
                    className="group w-full rounded-xl bg-background p-4 text-left transition-colors hover:bg-accent"
                  >
                    <div className="flex flex-col items-start gap-2">
                      <TipCategory category={tip.category} />
                      <div className="flex-1">
                        <h3 className="font-bold">{tip.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{tip.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  )
}
