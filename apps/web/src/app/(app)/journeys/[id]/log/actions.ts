'use server'

import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'

type TimeEntryResult = { error: string } | { success: true }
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

export async function createTimeEntry(
  journeyId: string,
  formData: FormData
): Promise<TimeEntryResult> {
  const userId = await requireAuth()
  const ownership = await requireJourneyOwner(journeyId, userId)
  if ('error' in ownership) return ownership

  const hoursRaw = (formData.get('hours') as string)?.trim()
  const minutesRaw = (formData.get('minutes') as string)?.trim()
  const notes = (formData.get('notes') as string)?.trim() || null
  const loggedAtRaw = (formData.get('loggedAt') as string)?.trim()

  const hours = parseInt(hoursRaw || '0', 10)
  const minutes = parseInt(minutesRaw || '0', 10)

  if (isNaN(hours) || hours < 0) return { error: 'Hours must be a non-negative number.' }
  if (isNaN(minutes) || minutes < 0 || minutes > 59)
    return { error: 'Minutes must be between 0 and 59.' }

  const durationMinutes = hours * 60 + minutes
  if (durationMinutes === 0) return { error: 'Duration must be greater than zero.' }

  const loggedAt = loggedAtRaw ? new Date(loggedAtRaw) : new Date()
  if (isNaN(loggedAt.getTime())) return { error: 'Invalid date.' }

  await prisma.timeEntry.create({
    data: { journeyId, durationMinutes, notes, loggedAt },
  })

  redirect(`/journeys/${journeyId}`)
}
