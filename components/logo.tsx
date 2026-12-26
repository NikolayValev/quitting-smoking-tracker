import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * The SmokeFree lockup: mark plus wordmark, in white.
 *
 * It only ever sits on the sky, so there is one version. The wordmark is live
 * text rather than the raster lockup: it stays selectable and searchable, and
 * the page never ships a second copy of the logo's pixels.
 *
 * `alt=""` is deliberate: the wordmark beside it already carries the name, so
 * labelling the mark too would make a screen reader say "SmokeFree" twice.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 text-white", className)}>
      <Image
        src="/logo-mark-white.png"
        alt=""
        width={171}
        height={240}
        priority
        className="h-6 w-auto"
      />
      <span className="text-lg font-bold tracking-tight">SmokeFree</span>
    </span>
  )
}
