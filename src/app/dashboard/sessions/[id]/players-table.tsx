'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { addPlayersToSession, updatePayment } from '@/app/actions/players'
import { toast } from 'sonner'
import { Check, DollarSign, Plus, Download } from 'lucide-react'

export default function PlayersTable({
  sessionId,
  sessionPlayers,
  sharePerPerson
}: {
  sessionId: string
  sessionPlayers: any[]
  sharePerPerson: number
}) {
  const [bulkNames, setBulkNames] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState<Record<string, string>>({})

  const handleBulkAdd = async () => {
    setIsAdding(true)
    const names = bulkNames.split('\n').map(n => n.trim()).filter(Boolean)
    
    if (names.length === 0) {
      toast.error('Please enter at least one name')
      setIsAdding(false)
      return
    }

    const res = await addPlayersToSession(sessionId, names)
    if (res?.error) {
      toast.error(res.error)
    } else {
      toast.success('Players added successfully!')
      setBulkNames('')
    }
    setIsAdding(false)
  }

  const handlePaymentUpdate = async (sessionPlayerId: string, fullPayment: boolean = false) => {
    let amount = fullPayment ? sharePerPerson : parseFloat(paymentAmount[sessionPlayerId] || '0')
    if (isNaN(amount) || amount < 0) {
      toast.error('Invalid payment amount')
      return
    }

    const res = await updatePayment(sessionPlayerId, amount)
    if (res?.error) {
      toast.error(res.error)
    } else {
      toast.success('Payment updated!')
      setPaymentAmount(prev => ({ ...prev, [sessionPlayerId]: '' }))
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid': return <Badge className="bg-green-600 hover:bg-green-700">Paid</Badge>
      case 'Partial': return <Badge className="bg-amber-500 hover:bg-amber-600">Partial</Badge>
      default: return <Badge variant="destructive">Unpaid</Badge>
    }
  }

  const exportCSV = () => {
    const headers = ['Name', 'Share', 'Paid', 'Due', 'Status']
    const csvContent = [
      headers.join(','),
      ...sessionPlayers.map(p => 
        [p.player.name, p.share_amount, p.paid_amount, p.due_amount, p.payment_status].join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `session_${sessionId}_players.csv`
    link.click()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold tracking-tight">Players & Payments</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-2">
            <Download className="h-4 w-4" /> Export CSV
          </Button>

          <Dialog>
            {/* @ts-expect-error asChild typing issue */}
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2"><Plus className="h-4 w-4" /> Add Players</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bulk Add Players</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Names (one per line)</Label>
                  <Textarea 
                    placeholder="Rahim&#10;Karim&#10;Sohan" 
                    className="min-h-[150px]"
                    value={bulkNames}
                    onChange={e => setBulkNames(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Adding players will automatically recalculate the per-person share if no payments have been made yet.
                  </p>
                </div>
                <Button onClick={handleBulkAdd} disabled={isAdding} className="w-full">
                  {isAdding ? 'Adding...' : 'Add Players'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Player</TableHead>
              <TableHead>Share</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessionPlayers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No players added to this session yet.
                </TableCell>
              </TableRow>
            ) : (
              sessionPlayers.map((sp) => (
                <TableRow key={sp.id}>
                  <TableCell className="font-medium">{sp.player.name}</TableCell>
                  <TableCell>${sharePerPerson.toFixed(2)}</TableCell>
                  <TableCell className="text-green-600 font-medium">${sp.paid_amount.toFixed(2)}</TableCell>
                  <TableCell className="text-red-600 font-medium">${sp.due_amount.toFixed(2)}</TableCell>
                  <TableCell>{getStatusBadge(sp.payment_status)}</TableCell>
                  <TableCell className="text-right">
                    {sp.payment_status !== 'Paid' && (
                      <div className="flex justify-end items-center gap-2">
                        <Input 
                          type="number" 
                          placeholder="Amt" 
                          className="w-20 h-8" 
                          value={paymentAmount[sp.id] !== undefined ? paymentAmount[sp.id] : ''}
                          onChange={(e) => setPaymentAmount(prev => ({...prev, [sp.id]: e.target.value}))}
                        />
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          onClick={() => handlePaymentUpdate(sp.id)}
                          title="Record Partial/Custom"
                        >
                          <DollarSign className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => handlePaymentUpdate(sp.id, true)}
                          title="Mark Fully Paid"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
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
