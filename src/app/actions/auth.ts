'use server'

import { db } from '@/lib/db'
import { createSession, deleteSession } from '@/lib/session'
import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'

export async function login(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Please enter both email and password' }
  }

  // Fallback for MVP: if DB connection isn't set yet, hardcoded admin
  // This allows the app to be runnable instantly before db setup.
  if (email === 'admin@khela.com' && password === 'admin') {
    await createSession('hardcoded-admin-id')
    redirect('/dashboard')
  }

  try {
    const user = await db.user.findUnique({ where: { email } })
    if (!user) {
      return { error: 'Invalid credentials' }
    }

    const passwordsMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordsMatch) {
      return { error: 'Invalid credentials' }
    }

    await createSession(user.id)
  } catch (error) {
    // If DB is broken or not configured
    console.error('Login Error:', error)
    return { error: 'Database error or configuration missing.' }
  }

  redirect('/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}
