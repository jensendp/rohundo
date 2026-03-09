import { notFound, redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'
import { LogTimeForm } from '@/components/journey/log-time-form'

export default async function LogTimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const journey = await prisma.journey.findUnique({
    where: { id },
    select: { id: true, title: true, userId: true },
  })

  if (!journey) notFound()
  if (journey.userId !== session.user.id) notFound()

  return (
    <div className="mx-auto max-w-lg">
      <div>
        <p className="text-sm text-gray-500">Logging time for</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">{journey.title}</h1>
      </div>
      <LogTimeForm journeyId={journey.id} />
    </div>
  )
}
