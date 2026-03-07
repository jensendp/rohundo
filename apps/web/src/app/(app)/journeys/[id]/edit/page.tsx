import { notFound, redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'
import { EditJourneyForm } from '@/components/journey/edit-journey-form'

export default async function EditJourneyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()

  const journey = await prisma.journey.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      title: true,
      discipline: true,
      description: true,
      isPublic: true,
    },
  })

  if (!journey) notFound()
  if (journey.userId !== session?.user?.id) redirect(`/journeys/${id}`)

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900">Edit journey</h1>
      <EditJourneyForm journey={journey} />
    </div>
  )
}
