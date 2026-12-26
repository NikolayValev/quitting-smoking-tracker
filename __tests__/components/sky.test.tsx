import React from "react"
import { describe, it, expect } from "vitest"
import { render } from "@testing-library/react"
import { Sky } from "@/components/sky"

const haze = (clearDays?: number) => {
  const { container } = render(<Sky clearDays={clearDays}>x</Sky>)
  const el = container.querySelector<HTMLElement>("[data-haze]")
  return el ? Number(el.style.opacity) : 0
}

describe("Sky", () => {
  it("clears as days are gone without, and is clear by thirty", () => {
    expect(haze(0)).toBeGreaterThan(haze(10))
    expect(haze(10)).toBeGreaterThan(haze(29))
    expect(haze(30)).toBe(0)
    expect(haze(400)).toBe(0)
  })

  it("is clear where there is no history to show", () => {
    expect(haze(undefined)).toBe(0)
  })
})
