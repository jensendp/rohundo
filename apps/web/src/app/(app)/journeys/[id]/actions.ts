'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'

type TimeEntryResult = { error: string } | { success: true }

async function requireAuth() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
    return '' // unreachable in production; redirect() throws in Next.js runtime
  }
  return session.user.id
}

export async function deleteTimeEntry(
  entryId: string,
  journeyId: string
): Promise<TimeEntryResult> {
  const userId = await requireAuth()

  const entry = await prisma.timeEntry.findUnique({
    where: { id: entryId },
    include: { journey: { select: { userId: true } } },
  })

  if (!entry) return { error: 'Time entry not found.' }
  if (entry.journey.userId !== userId) return { error: 'Not authorized.' }

  await prisma.timeEntry.delete({ where: { id: entryId } })

  revalidatePath(`/journeys/${journeyId}`)
  return { success: true }
}
