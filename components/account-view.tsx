import { DeleteAccountButton } from "@/app/account/delete-account-button"
import { ExportDataButton } from "@/app/account/export-data-button"
import { CheckinReminder } from "@/components/checkin-reminder"
import { SettingsGroup } from "@/components/settings-group"
import { Ground, Sky } from "@/components/sky"
import { SettingsForm } from "@/components/settings-form"
import type { UserSettings } from "@/lib/user-settings"

/**
 * Account settings: each group's title on the left, its controls on the right,
 * so the titles can be scanned down one edge. They stack on a phone.
 */
export function AccountView({
  name,
  email,
  settings,
  checkinReminder,
}: {
  name: string | null
  email: string | null
  settings: UserSettings
  checkinReminder: boolean
}) {
  return (
    <main>
      <Sky size="short">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Account</h1>
      </Sky>

      <Ground className="divide-y divide-border *:py-10 *:first:pt-0 *:last:pb-0">
        <SettingsGroup title="Profile">
          <dl className="space-y-3">
            {name && (
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium">{name}</dd>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-x-4">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="min-w-0 font-medium break-words">{email ?? "—"}</dd>
            </div>
          </dl>
        </SettingsGroup>

        <SettingsGroup
          title="Your quit"
          description="What you are quitting, and what the figures on your Today page are worked out from."
        >
          <SettingsForm settings={settings} submitLabel="Save changes" />
        </SettingsGroup>

        <CheckinReminder enabled={checkinReminder} />

        <SettingsGroup
          title="Your data"
          description="Download everything we hold about you, your profile and every check-in, as a JSON file."
        >
          <ExportDataButton />
        </SettingsGroup>

        <SettingsGroup
          title="Delete your data"
          description="Permanently deletes everything SmokeFree holds about you. This cannot be undone."
        >
          <p className="mb-4 max-w-[58ch] text-muted-foreground">
            Download your data first if you want to keep a copy. Your sign-in is shared with
            the other apps on nikolayvalev.com, so it stays. To remove it too, open Manage
            account from your profile picture at the top.
          </p>
          <DeleteAccountButton />
        </SettingsGroup>
      </Ground>
    </main>
  )
}
