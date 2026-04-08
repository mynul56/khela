import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { db } from '@/lib/db'
import { CalendarDays, Users, DollarSign, Activity } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function DashboardPage() {
  let stats = {
    totalSessions: 0,
    totalPlayers: 0,
    totalCollected: 0,
    totalDue: 0,
  }

  let recentSessions: any[] = []

  try {
    const rawSessions = await db.session.findMany({
      orderBy: { session_date: 'desc' },
      take: 5,
    })
    recentSessions = rawSessions

    stats.totalSessions = await db.session.count()
    stats.totalPlayers = await db.player.count()
    
    const aggregated = await db.sessionPlayer.aggregate({
      _sum: {
        paid_amount: true,
        due_amount: true,
      }
    })

    stats.totalCollected = aggregated._sum.paid_amount || 0
    stats.totalDue = aggregated._sum.due_amount || 0

  } catch (error) {
    console.warn('Database not connected or failed:', error)
    // Fallback UI or it will just show zeros
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <Link href="/dashboard/sessions/create">
          <Button>Create Session</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSessions}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Players</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPlayers}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${stats.totalCollected.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${stats.totalDue.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-semibold mb-4">Recent Sessions</h2>
      {recentSessions.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No sessions found. Create one to get started!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {recentSessions.map((s: any) => (
            <Card key={s.id}>
              <CardHeader>
                <CardTitle className="text-lg">{s.title}</CardTitle>
                <div className="text-sm text-muted-foreground">{s.turf_name} - {new Date(s.session_date).toLocaleDateString()}</div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4 text-sm mt-2">
                  <span>Status:</span>
                  <span className="font-medium bg-blue-100 text-blue-800 px-2 rounded-full">{s.status}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span>Total Cost:</span>
                  <span className="font-bold">${s.total_cost}</span>
                </div>
              </CardContent>
              <div className="p-4 border-t bg-muted/20">
                <Link href={`/dashboard/sessions/${s.id}`}>
                  <Button variant="outline" className="w-full">Manage Session</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
