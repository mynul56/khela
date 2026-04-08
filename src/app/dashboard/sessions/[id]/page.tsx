import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import PlayersTable from './players-table'
import { CalendarDays, MapPin, Users, DollarSign, SplitSquareHorizontal, CheckCircle2, AlertCircle } from 'lucide-react'

export default async function SessionDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const session = await db.session.findUnique({
    where: { id },
    include: {
      sessionPlayers: {
        include: {
          player: true,
        },
      },
    },
  })

  if (!session) {
    notFound()
  }

  const playersCount = session.sessionPlayers.length
  const sharePerPerson = playersCount > 0 ? (session.total_cost / playersCount) : 0
  
  const totalCollected = session.sessionPlayers.reduce((acc, p) => acc + p.paid_amount, 0)
  const totalDue = session.total_cost - totalCollected // Or reduce due_amount

  const paidCount = session.sessionPlayers.filter(p => p.payment_status === 'Paid').length
  const partialCount = session.sessionPlayers.filter(p => p.payment_status === 'Partial').length
  const unpaidCount = session.sessionPlayers.filter(p => p.payment_status === 'Unpaid').length

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight">{session.title}</h1>
            <Badge variant={session.status === 'Completed' ? 'secondary' : 'default'} className="text-sm">
              {session.status}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" /> {session.turf_name}, {session.turf_location}
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="h-4 w-4" /> {new Date(session.session_date).toLocaleDateString()} @ {session.start_time}
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${session.total_cost.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Players</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{playersCount}</div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Per Person</CardTitle>
            <SplitSquareHorizontal className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">${sharePerPerson.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collected</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${totalCollected.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{paidCount} fully paid</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining Due</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${totalDue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{unpaidCount} unpaid, {partialCount} partial</p>
          </CardContent>
        </Card>
      </div>

      <PlayersTable 
        sessionId={session.id} 
        sessionPlayers={session.sessionPlayers} 
        sharePerPerson={sharePerPerson} 
      />
    </div>
  )
}
