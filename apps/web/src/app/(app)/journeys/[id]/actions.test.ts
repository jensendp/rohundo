import { describe, it, expect, vi, beforeEach } from 'vitest'
import { deleteTimeEntry } from './actions'

vi.mock('@rohundo/db', () => ({
  prisma: {
    timeEntry: {
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
  },
}))

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

import { prisma } from '@rohundo/db'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

const mockAuth = vi.mocked(auth)
const mockFindUnique = vi.mocked(prisma.timeEntry.findUnique)
const mockDelete = vi.mocked(prisma.timeEntry.delete)
const mockRedirect = vi.mocked(redirect)
const mockRevalidatePath = vi.mocked(revalidatePath)

const ENTRY_ID = 'entry-1'
const JOURNEY_ID = 'journey-1'
const USER_ID = 'user-1'

function mockSession(userId = USER_ID) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mockAuth.mockResolvedValue({ user: { id: userId } } as any)
}

function mockEntry(overrides = {}) {
  mockFindUnique.mockResolvedValue({
    id: ENTRY_ID,
    journeyId: JOURNEY_ID,
    journey: { userId: USER_ID },
    ...overrides,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any)
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('deleteTimeEntry', () => {
  it('redirects to login when not authenticated', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockAuth.mockResolvedValue(null as any)
    await deleteTimeEntry(ENTRY_ID, JOURNEY_ID)
    expect(mockRedirect).toHaveBeenCalledWith('/login')
  })

  it('returns an error when the time entry is not found', async () => {
    mockSession()
    mockFindUnique.mockResolvedValue(null)
    const result = await deleteTimeEntry(ENTRY_ID, JOURNEY_ID)
    expect(result).toEqual({ error: 'Time entry not found.' })
  })

  it('returns an error when the user does not own the journey', async () => {
    mockSession('other-user')
    mockEntry()
    const result = await deleteTimeEntry(ENTRY_ID, JOURNEY_ID)
    expect(result).toEqual({ error: 'Not authorized.' })
  })

  it('deletes the entry and revalidates the journey page', async () => {
    mockSession()
    mockEntry()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockDelete.mockResolvedValue({} as any)

    const result = await deleteTimeEntry(ENTRY_ID, JOURNEY_ID)

    expect(mockDelete).toHaveBeenCalledWith({ where: { id: ENTRY_ID } })
    expect(mockRevalidatePath).toHaveBeenCalledWith(`/journeys/${JOURNEY_ID}`)
    expect(result).toEqual({ success: true })
  })
})
