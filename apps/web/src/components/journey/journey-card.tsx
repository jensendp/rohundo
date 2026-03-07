import Link from 'next/link'

type JourneyCardProps = {
  id: string
  title: string
  discipline: string
  description: string | null
  isPublic: boolean
  totalMinutes: number
}

const TARGET_MINUTES = 100 * 60

export function JourneyCard({
  id,
  title,
  discipline,
  description,
  isPublic,
  totalMinutes,
}: JourneyCardProps) {
  const totalHours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60
  const progressPercent = Math.min(Math.round((totalMinutes / TARGET_MINUTES) * 100), 100)
  const isComplete = totalMinutes >= TARGET_MINUTES

  return (
    <Link
      href={`/journeys/${id}`}
      className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{discipline}</p>
          <h3 className="mt-0.5 truncate text-base font-semibold text-gray-900">{title}</h3>
          {description && <p className="mt-1 line-clamp-2 text-sm text-gray-500">{description}</p>}
        </div>
        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
          {isPublic ? 'Public' : 'Private'}
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700">
            {totalHours}h {remainingMinutes > 0 ? `${remainingMinutes}m` : ''} logged
          </span>
          <span className={isComplete ? 'font-semibold text-brand-600' : 'text-gray-400'}>
            {isComplete ? '100h complete!' : `${progressPercent}%`}
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </Link>
  )
}
