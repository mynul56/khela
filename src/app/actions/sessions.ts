'use server'

import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createSession(prevState: any, formData: FormData) {
  try {
    const title = formData.get('title') as string
    const turf_name = formData.get('turf_name') as string
    const turf_location = formData.get('turf_location') as string
    const session_date = new Date(formData.get('session_date') as string)
    const start_time = formData.get('start_time') as string
    const end_time = (formData.get('end_time') as string) || undefined
    const total_cost = parseFloat(formData.get('total_cost') as string)
    const notes = formData.get('notes') as string

    if (!title || !turf_name || !turf_location || !session_date || !start_time || isNaN(total_cost)) {
      return { error: 'Missing required fields or invalid cost.' }
    }

    const session = await db.session.create({
      data: {
        title,
        turf_name,
        turf_location,
        session_date,
        start_time,
        end_time,
        total_cost,
        notes,
      },
    })
    
    // Fallback/Success handling happens outside
    return { success: true, sessionId: session.id }
  } catch (err: any) {
    console.error('Failed to create session:', err)
    return { error: 'Failed to create session: ' + err.message }
  }
}
