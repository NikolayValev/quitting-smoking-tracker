import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { getLogs } from './actions';
import { AppHeader } from '@/components/app-header';
import { Sky } from '@/components/sky';
import { Button } from '@/components/ui/button';
import { JourneyView } from '@/components/journey-view';
import { DailyLogDialog } from '@/components/daily-log-dialog';
import { CravingPatterns } from '@/components/craving-patterns';
import { getOrCreateUser } from '@/lib/auth/getOrCreateUser';
import { summariseCravings } from '@/lib/cravings';
import { recentCravings } from '@/lib/cravings.server';
import { logError } from '@/lib/observability/logger';
import { getUserSettings } from '@/lib/user-settings.server';
import { tracked } from '@/lib/substances';

export const dynamic = 'force-dynamic';

export default async function AppPage() {
  const result = await getLogs();
  const logs = result.success ? result.data ?? [] : [];

  const userId = await getOrCreateUser();
  const [settings, cravings] = await Promise.all([
    getUserSettings(userId),
    // Patterns are an extra. If they cannot be read, the journey still shows.
    recentCravings(userId).catch((error) => {
      logError('get_cravings_failed', error, { userId });
      return [];
    }),
  ]);
  const substances = tracked(settings.quitting);

  return (
    <div className="min-h-svh bg-background">
      <AppHeader currentPage="journey" />

      {logs.length === 0 ? (
        <main>
          <Sky clearDays={0}>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">No check-ins yet</h1>
            <p className="mt-4 max-w-[44ch] text-lg">
              Log a day and the chart starts here. One check-in is enough to begin.
            </p>
            <Button asChild size="lg" variant="sky" className="mt-6">
              <Link href="/onboarding">Log your first day</Link>
            </Button>
          </Sky>
        </main>
      ) : (
        <JourneyView
          editable
          entries={logs}
          quitting={settings.quitting}
          cravings={substances.map((substance) => (
            <CravingPatterns
              key={substance}
              substance={substance}
              named={substances.length > 1}
              summary={summariseCravings(cravings.filter((c) => c.substance === substance))}
            />
          ))}
          intro="Every check-in you have logged, and the shape they make."
          action={
            <DailyLogDialog
              quitting={settings.quitting}
              trigger={
                <Button variant="sky" className="shrink-0">
                  <PlusCircle aria-hidden />
                  Log today
                </Button>
              }
            />
          }
        />
      )}
    </div>
  );
}
