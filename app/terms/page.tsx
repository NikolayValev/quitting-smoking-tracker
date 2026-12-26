import Link from "next/link"
import { Logo } from "@/components/logo"
import { Ground, Sky } from "@/components/sky"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms of Service — SmokeFree",
}

export default function TermsPage() {
  return (
    <div className="min-h-svh bg-background">
      <main>
        <Sky size="short">
          <Link href="/" aria-label="SmokeFree home" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">Terms of Service</h1>
          <p className="mt-3">Last updated: May 2026</p>
        </Sky>
        <Ground>
          <div className="max-w-[68ch] space-y-10">
          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Service description</h2>
            <p className="text-muted-foreground">
              Quit Smoking Tracker is a free web application that helps you track your smoke-free journey. It is
              provided as-is with no uptime guarantees.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Not medical advice</h2>
            <p className="text-muted-foreground">
              This app provides motivational tools and progress tracking. It is not a substitute for medical advice,
              diagnosis, or treatment. If you are experiencing severe withdrawal symptoms or health concerns, please
              consult a healthcare professional.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Your account</h2>
            <p className="text-muted-foreground">
              You are responsible for keeping your sign-in secure. You own your data and can delete it at any time
              from your{" "}
              <Link href="/account" className="underline underline-offset-4">
                Account Settings
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Acceptable use</h2>
            <p className="text-muted-foreground">
              You agree not to use this service for any unlawful purpose or in a way that could harm others. We
              reserve the right to suspend accounts that abuse the service.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Limitation of liability</h2>
            <p className="text-muted-foreground">
              This service is provided free of charge. To the maximum extent permitted by law, we are not liable for
              any damages arising from your use of or inability to use this service.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Changes</h2>
            <p className="text-muted-foreground">
              We may update these terms occasionally. Continued use of the service after changes constitutes
              acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Contact</h2>
            <p className="text-muted-foreground">
              Questions about these terms? Contact us at{" "}
              <a href="mailto:nikolaivalev@gmail.com" className="underline underline-offset-4">
                nikolaivalev@gmail.com
              </a>
              .
            </p>
          </section>
          </div>
        </Ground>
      </main>
    </div>
  )
}
