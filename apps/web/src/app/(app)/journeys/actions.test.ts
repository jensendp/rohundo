import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@rohundo/db', () => ({
  prisma: {
    journey: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}))

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  notFound: vi.fn(),
}))

import { createJourney, updateJourney, deleteJourney } from './actions'
import { prisma } from '@rohundo/db'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

const mockAuth = vi.mocked(auth)
const mockCreate = vi.mocked(prisma.journey.create)
const mockFindUnique = vi.mocked(prisma.journey.findUnique)
const mockUpdate = vi.mocked(prisma.journey.update)
const mockDelete = vi.mocked(prisma.journey.delete)
const mockRedirect = vi.mocked(redirect)

const AUTHED_USER_ID = 'user-123'
const JOURNEY_ID = 'journey-456'

function makeFormData(fields: Record<string, string | undefined>): FormData {
  const fd = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) fd.append(key, value)
  }
  return fd
}

function mockSession(userId = AUTHED_USER_ID) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mockAuth.mockResolvedValue({ user: { id: userId } } as any)
}

function mockJourney(overrides = {}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mockFindUnique.mockResolvedValue({
    id: JOURNEY_ID,
    userId: AUTHED_USER_ID,
    title: 'Learn Rust',
    discipline: 'Programming',
    description: null,
    isPublic: true,
    ...overrides,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any)
}

describe('createJourney', () => {
  beforeEach(() => {
    mockSession()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockCreate.mockResolvedValue({ id: JOURNEY_ID } as any)
  })

  it('returns an error when title is missing', async () => {
    const result = await createJourney(makeFormData({ discipline: 'Programming' }))
    expect(result).toEqual({ error: 'Title is required.' })
  })

  it('returns an error when discipline is missing', async () => {
    const result = await createJourney(makeFormData({ title: 'Learn Rust' }))
    expect(result).toEqual({ error: 'Discipline is required.' })
  })

  it('creates a journey with valid data', async () => {
    await createJourney(
      makeFormData({ title: 'Learn Rust', discipline: 'Programming', isPublic: 'on' })
    )
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        userId: AUTHED_USER_ID,
        title: 'Learn Rust',
        discipline: 'Programming',
        description: null,
        isPublic: true,
      },
    })
  })

  it('redirects to the journey page after creation', async () => {
    await createJourney(makeFormData({ title: 'Learn Rust', discipline: 'Programming' }))
    expect(mockRedirect).toHaveBeenCalledWith(`/journeys/${JOURNEY_ID}`)
  })

  it('sets isPublic to false when checkbox is not checked', async () => {
    await createJourney(makeFormData({ title: 'Learn Rust', discipline: 'Programming' }))
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ isPublic: false }) })
    )
  })

  it('redirects to login when unauthenticated', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockAuth.mockResolvedValue(null as any)
    await createJourney(makeFormData({ title: 'Learn Rust', discipline: 'Programming' }))
    expect(mockRedirect).toHaveBeenCalledWith('/login')
  })
})

describe('updateJourney', () => {
  beforeEach(() => {
    mockSession()
    mockJourney()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockUpdate.mockResolvedValue({} as any)
  })

  it('returns an error when journey is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const result = await updateJourney(JOURNEY_ID, makeFormData({ title: 'New', discipline: 'X' }))
    expect(result).toEqual({ error: 'Journey not found.' })
  })

  it('returns an error when user does not own the journey', async () => {
    mockJourney({ userId: 'other-user' })
    const result = await updateJourney(JOURNEY_ID, makeFormData({ title: 'New', discipline: 'X' }))
    expect(result).toEqual({ error: 'Not authorized.' })
  })

  it('returns an error when title is missing', async () => {
    const result = await updateJourney(JOURNEY_ID, makeFormData({ discipline: 'Programming' }))
    expect(result).toEqual({ error: 'Title is required.' })
  })

  it('updates a journey with valid data', async () => {
    await updateJourney(
      JOURNEY_ID,
      makeFormData({ title: 'Master Rust', discipline: 'Programming', isPublic: 'on' })
    )
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: JOURNEY_ID },
      data: { title: 'Master Rust', discipline: 'Programming', description: null, isPublic: true },
    })
  })

  it('redirects to the journey page after update', async () => {
    await updateJourney(
      JOURNEY_ID,
      makeFormData({ title: 'Master Rust', discipline: 'Programming' })
    )
    expect(mockRedirect).toHaveBeenCalledWith(`/journeys/${JOURNEY_ID}`)
  })
})

describe('deleteJourney', () => {
  beforeEach(() => {
    mockSession()
    mockJourney()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockDelete.mockResolvedValue({} as any)
  })

  it('returns an error when journey is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const result = await deleteJourney(JOURNEY_ID)
    expect(result).toEqual({ error: 'Journey not found.' })
  })

  it('returns an error when user does not own the journey', async () => {
    mockJourney({ userId: 'other-user' })
    const result = await deleteJourney(JOURNEY_ID)
    expect(result).toEqual({ error: 'Not authorized.' })
  })

  it('deletes the journey', async () => {
    await deleteJourney(JOURNEY_ID)
    expect(mockDelete).toHaveBeenCalledWith({ where: { id: JOURNEY_ID } })
  })

  it('redirects to dashboard after deletion', async () => {
    await deleteJourney(JOURNEY_ID)
    expect(mockRedirect).toHaveBeenCalledWith('/dashboard')
  })
})
