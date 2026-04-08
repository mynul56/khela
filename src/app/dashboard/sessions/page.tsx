import { Button } from '@/components/ui/button'
import { db } from '@/lib/db'
import Link from 'next/link'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export default async function SessionsPage() {
  let sessions: any[] = []
  
  try {
    sessions = await db.session.findMany({
      orderBy: { session_date: 'desc' },
      include: {
        _count: {
          select: { sessionPlayers: true },
        },
      },
    })
  } catch (err) {
    console.error('Failed to load sessions:', err)
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Sessions</h1>
        <Link href="/dashboard/sessions/create">
          <Button>Create New Session</Button>
        </Link>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Turf Name</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Players</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No sessions found. Create your first session.
                </TableCell>
              </TableRow>
            ) : (
              sessions.map((session: any) => (
                <TableRow key={session.id}>
                  <TableCell className="font-medium">{session.title}</TableCell>
                  <TableCell>{session.turf_name}</TableCell>
                  <TableCell>
                    {new Date(session.session_date).toLocaleDateString()} at {session.start_time}
                  </TableCell>
                  <TableCell>{session._count.sessionPlayers}</TableCell>
                  <TableCell>${session.total_cost}</TableCell>
                  <TableCell>
                    <Badge variant={session.status === 'Completed' ? 'secondary' : 'default'}>
                      {session.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/dashboard/sessions/${session.id}`}>
                      <Button variant="outline" size="sm">Manage</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
