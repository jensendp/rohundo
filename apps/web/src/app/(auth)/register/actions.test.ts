import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock @rohundo/db before importing the action
vi.mock('@rohundo/db', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}))

// Mock next-auth signIn
vi.mock('@/lib/auth', () => ({
  signIn: vi.fn(),
}))

import { register } from './actions'
import { prisma } from '@rohundo/db'
import { signIn } from '@/lib/auth'

const mockFindUnique = vi.mocked(prisma.user.findUnique)
const mockCreate = vi.mocked(prisma.user.create)
const mockSignIn = vi.mocked(signIn)

function makeFormData(fields: Record<string, string>): FormData {
  const fd = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    fd.append(key, value)
  }
  return fd
}

describe('register action', () => {
  beforeEach(() => {
    mockFindUnique.mockResolvedValue(null)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockCreate.mockResolvedValue({} as any)
    mockSignIn.mockResolvedValue(undefined)
  })

  it('returns an error when name is missing', async () => {
    const result = await register(null, makeFormData({ email: 'a@b.com', password: 'password123' }))
    expect(result).toEqual({ error: 'All fields are required.' })
  })

  it('returns an error when email is missing', async () => {
    const result = await register(null, makeFormData({ name: 'Derek', password: 'password123' }))
    expect(result).toEqual({ error: 'All fields are required.' })
  })

  it('returns an error when password is missing', async () => {
    const result = await register(null, makeFormData({ name: 'Derek', email: 'a@b.com' }))
    expect(result).toEqual({ error: 'All fields are required.' })
  })

  it('returns an error when password is shorter than 8 characters', async () => {
    const result = await register(
      null,
      makeFormData({ name: 'Derek', email: 'a@b.com', password: 'short' })
    )
    expect(result).toEqual({ error: 'Password must be at least 8 characters.' })
  })

  it('returns an error when the email is already registered', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockFindUnique.mockResolvedValue({ id: 'existing-id', email: 'a@b.com' } as any)

    const result = await register(
      null,
      makeFormData({ name: 'Derek', email: 'a@b.com', password: 'password123' })
    )
    expect(result).toEqual({ error: 'An account with that email already exists.' })
  })

  it('creates a user and calls signIn when credentials are valid', async () => {
    mockFindUnique.mockResolvedValue(null)

    await register(null, makeFormData({ name: 'Derek', email: 'a@b.com', password: 'password123' }))

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ name: 'Derek', email: 'a@b.com' }),
      })
    )
    expect(mockSignIn).toHaveBeenCalledWith('credentials', {
      email: 'a@b.com',
      password: 'password123',
      redirectTo: '/dashboard',
    })
  })

  it('hashes the password before storing it', async () => {
    await register(null, makeFormData({ name: 'Derek', email: 'a@b.com', password: 'password123' }))

    const createCall = mockCreate.mock.calls[0][0]
    expect(createCall.data.password).not.toBe('password123')
    expect(createCall.data.password).toMatch(/^\$2[aby]\$/)
  })
})
