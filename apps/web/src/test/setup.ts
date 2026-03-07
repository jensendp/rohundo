import '@testing-library/jest-dom'
import { vi, afterEach } from 'vitest'

// next-auth imports from next/server which doesn't resolve in jsdom.
// Provide a minimal mock with a working AuthError class.
vi.mock('next-auth', () => {
  class AuthError extends Error {
    constructor(message?: string) {
      super(message)
      this.name = 'AuthError'
    }
  }
  return { AuthError }
})

// Reset all mocks between tests
afterEach(() => {
  vi.clearAllMocks()
})
