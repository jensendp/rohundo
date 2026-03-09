import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createTimeEntry } from './actions'

vi.mock('@rohundo/db', () => ({
  prisma: {
    journey: { findUnique: vi.fn() },
    timeEntry: { create: vi.fn() },
  },
}))

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

import { prisma } from '@rohundo/db'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

const mockAuth = vi.mocked(auth)
const mockFindUnique = vi.mocked(prisma.journey.findUnique)
const mockCreate = vi.mocked(prisma.timeEntry.create)
const mockRedirect = vi.mocked(redirect)

const JOURNEY_ID = 'journey-1'
const USER_ID = 'user-1'

function makeFormData(fields: Record<string, string>) {
  const fd = new FormData()
  for (const [k, v] of Object.entries(fields)) fd.append(k, v)
  return fd
}

function mockSession(userId = USER_ID) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mockAuth.mockResolvedValue({ user: { id: userId } } as any)
}

function mockJourney(overrides = {}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mockFindUnique.mockResolvedValue({ id: JOURNEY_ID, userId: USER_ID, ...overrides } as any)
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('createTimeEntry', () => {
  it('redirects to login when not authenticated', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockAuth.mockResolvedValue(null as any)
    await createTimeEntry(JOURNEY_ID, makeFormData({ hours: '1', minutes: '0' }))
    expect(mockRedirect).toHaveBeenCalledWith('/login')
  })

  it('returns an error when journey is not found', async () => {
    mockSession()
    mockFindUnique.mockResolvedValue(null)
    const result = await createTimeEntry(JOURNEY_ID, makeFormData({ hours: '1', minutes: '0' }))
    expect(result).toEqual({ error: 'Journey not found.' })
  })

  it('returns an error when user does not own the journey', async () => {
    mockSession('other-user')
    mockJourney()
    const result = await createTimeEntry(JOURNEY_ID, makeFormData({ hours: '1', minutes: '0' }))
    expect(result).toEqual({ error: 'Not authorized.' })
  })

  it('returns an error when duration is zero', async () => {
    mockSession()
    mockJourney()
    const result = await createTimeEntry(JOURNEY_ID, makeFormData({ hours: '0', minutes: '0' }))
    expect(result).toEqual({ error: 'Duration must be greater than zero.' })
  })

  it('returns an error when minutes exceed 59', async () => {
    mockSession()
    mockJourney()
    const result = await createTimeEntry(JOURNEY_ID, makeFormData({ hours: '0', minutes: '60' }))
    expect(result).toEqual({ error: 'Minutes must be between 0 and 59.' })
  })

  it('returns an error when hours is negative', async () => {
    mockSession()
    mockJourney()
    const result = await createTimeEntry(JOURNEY_ID, makeFormData({ hours: '-1', minutes: '0' }))
    expect(result).toEqual({ error: 'Hours must be a non-negative number.' })
  })

  it('returns an error for an invalid date', async () => {
    mockSession()
    mockJourney()
    const result = await createTimeEntry(
      JOURNEY_ID,
      makeFormData({ hours: '1', minutes: '0', loggedAt: 'not-a-date' })
    )
    expect(result).toEqual({ error: 'Invalid date.' })
  })

  it('creates a time entry and redirects on valid input', async () => {
    mockSession()
    mockJourney()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockCreate.mockResolvedValue({} as any)

    await createTimeEntry(
      JOURNEY_ID,
      makeFormData({ hours: '1', minutes: '30', notes: 'Good session', loggedAt: '2026-03-07' })
    )

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        journeyId: JOURNEY_ID,
        durationMinutes: 90,
        notes: 'Good session',
        loggedAt: new Date('2026-03-07'),
      },
    })
    expect(mockRedirect).toHaveBeenCalledWith(`/journeys/${JOURNEY_ID}`)
  })

  it('creates a time entry with notes omitted when empty', async () => {
    mockSession()
    mockJourney()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockCreate.mockResolvedValue({} as any)

    await createTimeEntry(
      JOURNEY_ID,
      makeFormData({ hours: '2', minutes: '0', loggedAt: '2026-03-07' })
    )

    expect(mockCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ durationMinutes: 120, notes: null }),
    })
  })

  it('creates a time entry with only minutes provided', async () => {
    mockSession()
    mockJourney()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockCreate.mockResolvedValue({} as any)

    await createTimeEntry(
      JOURNEY_ID,
      makeFormData({ hours: '0', minutes: '45', loggedAt: '2026-03-07' })
    )

    expect(mockCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ durationMinutes: 45 }),
    })
  })
})
