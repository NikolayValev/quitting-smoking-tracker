"use client"

import { SkyScreen } from "@/components/sky"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function WellnessError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <SkyScreen>
      <Card className="bg-background w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>This page did not load</CardTitle>
          <CardDescription>We couldn&apos;t load the craving tools. Please try again.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button onClick={reset} className="w-full">
            Try again
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <a href="/dashboard">Back to Today</a>
          </Button>
        </CardContent>
      </Card>
    </SkyScreen>
  )
}
