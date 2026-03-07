'use server'

import { signIn } from '@/lib/auth'
import { AuthError } from 'next-auth'

type LoginResult = { error: string } | { success: true }

export async function login(formData: FormData): Promise<LoginResult> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  try {
    await signIn('credentials', { email, password, redirectTo: '/dashboard' })
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: 'Invalid email or password.' }
    }
    throw err
  }

  return { success: true }
}
