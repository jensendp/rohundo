'use server'

import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'

type JourneyResult = { error: string } | { success: true }
type OwnershipResult =
  | { error: string }
  | { journey: NonNullable<Awaited<ReturnType<typeof prisma.journey.findUnique>>> }

async function requireAuth() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
    return '' // unreachable in production; redirect() throws in Next.js runtime
  }
  return session.user.id
}

async function requireJourneyOwner(journeyId: string, userId: string): Promise<OwnershipResult> {
  const journey = await prisma.journey.findUnique({ where: { id: journeyId } })
  if (!journey) return { error: 'Journey not found.' }
  if (journey.userId !== userId) return { error: 'Not authorized.' }
  return { journey }
}

export async function createJourney(formData: FormData): Promise<JourneyResult> {
  const userId = await requireAuth()
  const title = (formData.get('title') as string)?.trim()
  const discipline = (formData.get('discipline') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null
  const isPublic = formData.get('isPublic') === 'on'

  if (!title) return { error: 'Title is required.' }
  if (!discipline) return { error: 'Discipline is required.' }

  const journey = await prisma.journey.create({
    data: { userId, title, discipline, description, isPublic },
  })

  redirect(`/journeys/${journey.id}`)
}

export async function updateJourney(journeyId: string, formData: FormData): Promise<JourneyResult> {
  const userId = await requireAuth()
  const ownership = await requireJourneyOwner(journeyId, userId)
  if ('error' in ownership) return ownership

  const title = (formData.get('title') as string)?.trim()
  const discipline = (formData.get('discipline') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null
  const isPublic = formData.get('isPublic') === 'on'

  if (!title) return { error: 'Title is required.' }
  if (!discipline) return { error: 'Discipline is required.' }

  await prisma.journey.update({
    where: { id: journeyId },
    data: { title, discipline, description, isPublic },
  })

  redirect(`/journeys/${journeyId}`)
}

export async function deleteJourney(journeyId: string): Promise<JourneyResult> {
  const userId = await requireAuth()
  const ownership = await requireJourneyOwner(journeyId, userId)
  if ('error' in ownership) return ownership

  await prisma.journey.delete({ where: { id: journeyId } })

  redirect('/dashboard')
}
