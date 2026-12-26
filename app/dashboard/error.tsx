"use client"

import { SkyScreen } from "@/components/sky"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function DashboardError({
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
          <CardTitle>Today did not load</CardTitle>
          <CardDescription>
            We couldn&apos;t load your progress. This may be a session issue.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button onClick={reset} className="w-full">
            Try again
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/sign-in">Sign in again</Link>
          </Button>
        </CardContent>
      </Card>
    </SkyScreen>
  )
}
