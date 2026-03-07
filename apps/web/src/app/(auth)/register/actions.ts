'use server'

import bcrypt from 'bcryptjs'
import { prisma } from '@rohundo/db'
import { signIn } from '@/lib/auth'
import { AuthError } from 'next-auth'

type RegisterResult = { error: string } | { success: true }

export async function register(formData: FormData): Promise<RegisterResult> {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!name || !email || !password) {
    return { error: 'All fields are required.' }
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { error: 'An account with that email already exists.' }
  }

  const hashed = await bcrypt.hash(password, 12)

  await prisma.user.create({
    data: { name, email, password: hashed },
  })

  try {
    await signIn('credentials', { email, password, redirectTo: '/dashboard' })
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: 'Account created but sign-in failed. Please log in.' }
    }
    throw err
  }

  return { success: true }
}
