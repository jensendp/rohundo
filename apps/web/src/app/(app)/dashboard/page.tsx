import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'
import { JourneyCard } from '@/components/journey/journey-card'

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id

  const journeys = await prisma.journey.findMany({
    where: { userId },
    include: { timeEntries: { select: { durationMinutes: true } } },
    orderBy: { updatedAt: 'desc' },
  })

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
    </div>
  )
}
