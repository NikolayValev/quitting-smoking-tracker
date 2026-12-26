import Link from "next/link"
import { NAV_ITEMS, type NavKey } from "@/lib/nav"
import { cn } from "@/lib/utils"

/**
 * The small-screen half of the primary nav.
 *
 * A bar rather than the drawer it replaced, because of one destination: help
 * with a craving was behind a menu, two taps from the screen people open. Now
 * it is one tap from anywhere, under the thumb.
 *
 * Both halves read NAV_ITEMS so they cannot drift. The page makes room for it
 * in globals.css, by way of `data-tab-bar`.
 */
export function TabBar({ currentPage }: { currentPage?: NavKey }) {
  return (
    <nav
      aria-label="Main"
      data-tab-bar
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:hidden"
    >
      <ul className="grid grid-cols-5 gap-0.5">
        {NAV_ITEMS.map(({ key, href, label, icon: Icon }) => {
          const active = currentPage === key
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold transition-colors",
                  active ? "bg-secondary text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5.5" aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
