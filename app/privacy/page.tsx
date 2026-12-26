import Link from "next/link"
import { Logo } from "@/components/logo"
import { Ground, Sky } from "@/components/sky"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy — SmokeFree",
}

export default function PrivacyPage() {
  return (
    <div className="min-h-svh bg-background">
      <main>
        <Sky size="short">
          <Link href="/" aria-label="SmokeFree home" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">Privacy Policy</h1>
          <p className="mt-3">Last updated: November 2026</p>
        </Sky>
        <Ground>
          <div className="max-w-[68ch] space-y-10">
          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">What we collect</h2>
            <p className="text-muted-foreground">
              When you sign in, we receive your email address, and your name if you have given one. We also store
              what you enter in the app: whether you are quitting cigarettes, cannabis or both; how much you
              smoked or used a day before quitting and what it cost; your daily check-ins, with how many
              cigarettes you smoked and how many times you used cannabis, and any note on them; and the
              cravings you record (which substance, the moment it hit, how strong it was, whether it passed,
              and the hour on your clock).
            </p>
            <p className="text-muted-foreground mt-3">
              If you turn on notifications, we store the address your browser gives us for delivering them. If
              you turn on the daily reminder, we store your time zone, so that it arrives in your day rather
              than ours.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">How we use your data</h2>
            <p className="text-muted-foreground">
              Your data is used solely to power your personal smoke-free dashboard — calculating days smoke-free,
              money saved, and milestone achievements. We do not sell, share, or use your data for advertising.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Where your data is stored</h2>
            <p className="text-muted-foreground">
              Your data is stored securely in Neon (PostgreSQL), accessed through Drizzle ORM. Every database query
              is scoped to your account at the application level, so only your own records are ever read or written.
              Sign-in is handled by Clerk and is shared with the other apps on nikolayvalev.com: one sign-in works
              across them, but each app keeps its own data, and none of them can read what you record here.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Your data: access and deletion</h2>
            <p className="text-muted-foreground">
              You can download a copy of everything we hold about you at any time from your{" "}
              <Link href="/account" className="underline underline-offset-4">
                Account Settings
              </Link>
              . The export is a JSON file containing your profile and every log you have recorded.
            </p>
            <p className="text-muted-foreground mt-3">
              You can also delete your data from the same page. That permanently removes everything SmokeFree holds
              about you, including your settings, check-ins, cravings and buddy shares. We show you a deletion
              receipt when it completes, noting how many logs were erased; the receipt is yours alone and is not
              stored by us, so save it if you want a record.
            </p>
            <p className="text-muted-foreground mt-3">
              Deleting your SmokeFree data leaves your sign-in in place, because the other apps use it too. You can
              delete the sign-in itself from Manage account, under your profile picture; when you do, every app
              that uses it, SmokeFree included, erases what it holds about you.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Sharing with a buddy</h2>
            <p className="text-muted-foreground">
              You can invite one or more people to follow your progress. A buddy sees two
              things: how many days you have gone without, and how many health milestones
              you have reached. A sponsor also sees the last day you slipped and how many days
              you slipped in the past month. Neither can see what you are quitting, your
              individual check-ins, how much you smoked or used on any day, or any note you
              have written — those never leave your account. If you are quitting both, the
              streak they see counts only days with neither.
            </p>
            <p className="text-muted-foreground mt-3">
              Sharing is off unless you create an invite. Invite links expire after seven
              days if unused, work once, and either of you can end the share at any time from
              the Buddies page. Ending it takes effect immediately. Deleting your data
              removes every share on both sides.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Analytics</h2>
            <p className="text-muted-foreground">
              We use Vercel Analytics to understand aggregate usage patterns (page views, performance); it does not
              use cookies or collect personally identifiable information. We also use PostHog to understand product
              usage — sign-ins, daily logs, craving strategies, and milestones reached. PostHog events are tied to
              your Clerk user ID, never your name or email, and never include your notes, what you are quitting, or exact counts
              (only coarse ranges). Session recording and click-content capture are disabled.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">Contact</h2>
            <p className="text-muted-foreground">
              For privacy-related questions, contact us at{" "}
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
