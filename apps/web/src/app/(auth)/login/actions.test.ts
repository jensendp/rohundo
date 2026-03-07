import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/auth', () => ({
  signIn: vi.fn(),
}))

import { login } from './actions'
import { signIn } from '@/lib/auth'
import { AuthError } from 'next-auth'

const mockSignIn = vi.mocked(signIn)

function makeFormData(fields: Record<string, string>): FormData {
  const fd = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    fd.append(key, value)
  }
  return fd
}

describe('login action', () => {
  beforeEach(() => {
    mockSignIn.mockResolvedValue(undefined)
  })

  it('returns an error when email is missing', async () => {
    const result = await login(null, makeFormData({ password: 'password123' }))
    expect(result).toEqual({ error: 'Email and password are required.' })
  })

  it('returns an error when password is missing', async () => {
    const result = await login(null, makeFormData({ email: 'a@b.com' }))
    expect(result).toEqual({ error: 'Email and password are required.' })
  })

  it('calls signIn with the correct credentials', async () => {
    await login(null, makeFormData({ email: 'a@b.com', password: 'password123' }))

    expect(mockSignIn).toHaveBeenCalledWith('credentials', {
      email: 'a@b.com',
      password: 'password123',
      redirectTo: '/dashboard',
    })
  })

  it('returns an error when signIn throws an AuthError', async () => {
    mockSignIn.mockRejectedValue(new AuthError('CredentialsSignin'))

    const result = await login(null, makeFormData({ email: 'a@b.com', password: 'wrongpassword' }))
    expect(result).toEqual({ error: 'Invalid email or password.' })
  })

  it('re-throws non-AuthError exceptions', async () => {
    mockSignIn.mockRejectedValue(new Error('Database connection failed'))

    await expect(
      login(null, makeFormData({ email: 'a@b.com', password: 'password123' }))
    ).rejects.toThrow('Database connection failed')
  })
})
