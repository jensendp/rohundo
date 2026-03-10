import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'
import { JourneyCard } from '@/components/journey/journey-card'

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id

  const [journeys, recentEntries] = await Promise.all([
    prisma.journey.findMany({
      where: { userId },
      include: { timeEntries: { select: { durationMinutes: true } } },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.timeEntry.findMany({
      where: { journey: { userId } },
      include: { journey: { select: { id: true, title: true } } },
      orderBy: { loggedAt: 'desc' },
      take: 5,
    }),
  ])

  const totalMinutesAll = journeys.reduce(
    (sum: number, j) => sum + j.timeEntries.reduce((s: number, e) => s + e.durationMinutes, 0),
    0
  )
  const totalHoursAll = Math.floor(totalMinutesAll / 60)

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your journeys</h1>
          {journeys.length > 0 && (
            <p className="mt-1 text-sm text-gray-500">
              {totalHoursAll}h logged across {journeys.length} journey
              {journeys.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Link
          href="/journeys/new"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New journey
        </Link>
      </div>

      {journeys.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-gray-500">You have no journeys yet.</p>
          <Link
            href="/journeys/new"
            className="mt-3 inline-block rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Start your first journey
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {journeys.map((journey) => {
            const totalMinutes = journey.timeEntries.reduce(
              (s: number, e) => s + e.durationMinutes,
              0
            )
            return (
              <JourneyCard
                key={journey.id}
                id={journey.id}
                title={journey.title}
                discipline={journey.discipline}
                description={journey.description}
                isPublic={journey.isPublic}
                totalMinutes={totalMinutes}
              />
            )
          })}
        </div>
      )}

      {recentEntries.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900">Recent activity</h2>
          <ul className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {recentEntries.map((entry) => {
              const h = Math.floor(entry.durationMinutes / 60)
              const m = entry.durationMinutes % 60
              const dateStr = entry.loggedAt.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
              return (
                <li key={entry.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/journeys/${entry.journey.id}`}
                      className="text-sm font-medium text-gray-900 hover:text-brand-600"
                    >
                      {entry.journey.title}
                    </Link>
                    <p className="text-sm text-gray-500">
                      {h > 0 ? `${h}h ` : ''}
                      {m > 0 ? `${m}m` : ''}
                      {entry.notes ? ` · ${entry.notes}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm text-gray-400">{dateStr}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
