import { notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'
import { DeleteJourneyButton } from '@/components/journey/delete-journey-button'
import { DeleteTimeEntryButton } from '@/components/journey/delete-time-entry-button'

export default async function JourneyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()

  const journey = await prisma.journey.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true } },
      timeEntries: {
        select: { id: true, durationMinutes: true, notes: true, loggedAt: true },
        orderBy: { loggedAt: 'desc' },
      },
    },
  })

  if (!journey) notFound()

  const isOwner = session?.user?.id === journey.userId
  const totalMinutes = journey.timeEntries.reduce((sum: number, e) => sum + e.durationMinutes, 0)
  const totalHours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60
  const progressPercent = Math.min(Math.round((totalMinutes / (100 * 60)) * 100), 100)

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-brand-600">
            {journey.discipline}
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-gray-900">{journey.title}</h1>
          <p className="mt-1 text-sm text-gray-400">
            by {journey.user.name} &middot; <span>{journey.isPublic ? 'Public' : 'Private'}</span>
          </p>
        </div>
        {isOwner && (
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/journeys/${journey.id}/edit`}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit
            </Link>
            <DeleteJourneyButton journeyId={journey.id} />
          </div>
        )}
      </div>

      {journey.description && <p className="mt-4 text-gray-600">{journey.description}</p>}

      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-3xl font-bold text-gray-900">
              {totalHours}
              <span className="text-lg font-normal text-gray-500">h</span>
              {remainingMinutes > 0 && (
                <>
                  {' '}
                  {remainingMinutes}
                  <span className="text-lg font-normal text-gray-500">m</span>
                </>
              )}
            </p>
            <p className="text-sm text-gray-500">of 100 hours logged</p>
          </div>
          <p className="text-2xl font-bold text-brand-600">{progressPercent}%</p>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Time entries</h2>
          {isOwner && (
            <Link
              href={`/journeys/${journey.id}/log`}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
            >
              Log time
            </Link>
          )}
        </div>
        {journey.timeEntries.length === 0 ? (
          <p className="mt-4 text-sm text-gray-400">
            No time entries yet.{isOwner ? ' Log your first session to get started.' : ''}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100">
            {journey.timeEntries.map((entry) => {
              const h = Math.floor(entry.durationMinutes / 60)
              const m = entry.durationMinutes % 60
              const dateStr = entry.loggedAt.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
              return (
                <li key={entry.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {h > 0 ? `${h}h ` : ''}
                      {m > 0 ? `${m}m` : ''}
                    </p>
                    {entry.notes && (
                      <p className="mt-0.5 truncate text-sm text-gray-500">{entry.notes}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm text-gray-400">{dateStr}</span>
                    {isOwner && <DeleteTimeEntryButton entryId={entry.id} journeyId={journey.id} />}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
