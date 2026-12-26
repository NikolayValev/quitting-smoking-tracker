import type { LucideIcon } from "lucide-react"
import { CalendarDays, TrendingDown, UserRound, Users, Waves } from "lucide-react"

export type NavKey = "dashboard" | "journey" | "wellness" | "buddies" | "account"

export type NavItem = {
  key: NavKey
  href: string
  label: string
  icon: LucideIcon
}

/**
 * The app's primary destinations, in one place.
 *
 * The desktop bar and the phone tab bar both read from this. They used to be
 * written out separately, which is how the phone came to be missing three of
 * the four links.
 *
 * Labels say when you would open a page rather than what it holds: "Craving",
 * not "Wellness". The keys and routes keep their older names.
 */
export const NAV_ITEMS: NavItem[] = [
  { key: "dashboard", href: "/dashboard", label: "Today", icon: CalendarDays },
  { key: "journey", href: "/app", label: "Journey", icon: TrendingDown },
  { key: "wellness", href: "/wellness", label: "Craving", icon: Waves },
  { key: "buddies", href: "/buddies", label: "Buddies", icon: Users },
  { key: "account", href: "/account", label: "Account", icon: UserRound },
]
