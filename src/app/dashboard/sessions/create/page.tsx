'use client'

import { useActionState, useEffect } from 'react'
import { createSession } from '@/app/actions/sessions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'

const initialState: any = {
  error: '',
  success: false,
  sessionId: '',
}

export default function CreateSessionPage() {
  const [state, formAction, pending] = useActionState(createSession, initialState)
  const router = useRouter()

  useEffect(() => {
    if (state?.success && state.sessionId) {
      toast.success('Session created successfully!')
      router.push(`/dashboard/sessions/${state.sessionId}`)
    } else if (state?.error) {
      toast.error(state.error)
    }
  }, [state, router])

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create Session</h1>
        <Link href="/dashboard/sessions">
          <Button variant="outline">Cancel</Button>
        </Link>
      </div>

      <Card>
        <form action={formAction}>
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
            <CardDescription>Enter the basic info for the turf session.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Session Title</Label>
              <Input id="title" name="title" placeholder="Friday Night Football" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="turf_name">Turf/Roof Name</Label>
                <Input id="turf_name" name="turf_name" placeholder="Metro Turf" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="turf_location">Turf Location</Label>
                <Input id="turf_location" name="turf_location" placeholder="Banani" required />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="session_date">Date</Label>
                <Input id="session_date" name="session_date" type="date" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start_time">Start Time</Label>
                <Input id="start_time" name="start_time" type="time" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_time">End Time (Optional)</Label>
                <Input id="end_time" name="end_time" type="time" />
              </div>
            </div>

            <div className="space-y-2 border-t pt-4">
              <Label htmlFor="total_cost">Total Turf Cost ($)</Label>
              <Input id="total_cost" name="total_cost" type="number" step="0.01" placeholder="1500" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea id="notes" name="notes" placeholder="Bring your own water." className="min-h-[100px]" />
            </div>

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? 'Creating...' : 'Create Session'}
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
