import Link from "next/link"
import { UserButton } from "@clerk/nextjs"
import { Logo } from "@/components/logo"
import { TabBar } from "@/components/tab-bar"
import { NAV_ITEMS, type NavKey } from "@/lib/nav"
import { cn } from "@/lib/utils"

type AppHeaderProps = {
  currentPage?: NavKey
}

/**
 * The top of the sky, with the navigation in it.
 *
 * Its colour is the colour the sky below starts from, so the two read as one.
 * The craving screen is at dusk, so its header is too.
 */
export function AppHeader({ currentPage }: AppHeaderProps) {
  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-20 pt-[env(safe-area-inset-top)] text-white",
          currentPage === "wellness" ? "bg-dusk-top" : "bg-sky-top",
        )}
      >
        <div className="shell flex h-16 items-center gap-6 [--ring:white]">
          <Link href="/dashboard" aria-label="SmokeFree home" className="flex h-11 shrink-0 items-center">
            <Logo />
          </Link>

          {/* Below `sm` this is replaced by TabBar, not dropped. */}
          <nav aria-label="Main" className="hidden flex-1 items-center gap-1 sm:flex">
            {NAV_ITEMS.map(({ key, href, label }) => {
              const active = currentPage === key
              return (
                <Link
                  key={key}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center rounded-full px-3 text-base font-medium transition-colors md:px-4",
                    active ? "bg-white font-semibold text-dusk-ink" : "hover:bg-white/15",
                  )}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center">
            <UserButton />
          </div>
        </div>
      </header>
      <TabBar currentPage={currentPage} />
    </>
  )
}
