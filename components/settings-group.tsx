import type { ReactNode } from "react"

/** One titled group on the account page. */
export function SettingsGroup({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-x-16 gap-y-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      <div className="max-w-2xl">{children}</div>
    </section>
  )
}
