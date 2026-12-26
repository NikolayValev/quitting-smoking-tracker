import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { TabBar } from "@/components/tab-bar"
import { NAV_ITEMS } from "@/lib/nav"

describe("TabBar", () => {
  it("is the only nav on small screens, so it carries every destination", () => {
    // The regression this guards: the desktop links are `hidden sm:flex`, so
    // anything missing here is unreachable on a phone.
    render(<TabBar />)

    for (const item of NAV_ITEMS) {
      expect(screen.getByRole("link", { name: item.label })).toHaveAttribute("href", item.href)
    }
  })

  it("puts help with a craving one tap away, with nothing to open first", () => {
    render(<TabBar />)
    expect(screen.getByRole("link", { name: "Craving" })).toHaveAttribute("href", "/wellness")
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("marks the current section for assistive tech, not just colour", () => {
    render(<TabBar currentPage="wellness" />)

    expect(screen.getByRole("link", { name: "Craving" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Today" })).not.toHaveAttribute("aria-current")
  })
})
