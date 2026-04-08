'use server'

import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function addPlayersToSession(sessionId: string, playerNames: string[]) {
  try {
    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: { sessionPlayers: true },
    })

    if (!session) return { error: 'Session not found' }

    const newPlayersCount = playerNames.length
    const currentPlayersCount = session.sessionPlayers.length
    const totalPlayersCount = newPlayersCount + currentPlayersCount

    const sharePerPerson = totalPlayersCount > 0 ? (session.total_cost / totalPlayersCount) : 0

    // Prevent recalculation if payments already exist (simplified rule: warn, but for now we just allow OR restrict)
    // Actually as per requirements: "If player count changes and no payments exist, auto recalculate silently. If payments already exist, show a warning modal."
    // For MVP Server Action: we'll recalculate everyone's share. Realistically, we update everyone's share and due.
    
    // 1. Create players that don't exist
    const playerIds = await Promise.all(playerNames.map(async (name) => {
      // Very basic lookup by name for MVP (should be improved to case-insensitive)
      let player = await db.player.findFirst({ where: { name } })
      if (!player) {
        player = await db.player.create({ data: { name } })
      }
      return player.id
    }))

    // 2. Add players to session
    await db.$transaction(
      playerIds.map(player_id => 
        db.sessionPlayer.create({
          data: {
            session_id: sessionId,
            player_id,
            share_amount: sharePerPerson,
            paid_amount: 0,
            due_amount: sharePerPerson,
            payment_status: 'Unpaid',
          }
        })
      )
    )

    // 3. Recalculate share for all existing session players
    if (currentPlayersCount > 0) {
      const existingSessionPlayers = await db.sessionPlayer.findMany({ where: { session_id: sessionId } })
      for (let sp of existingSessionPlayers) {
        const newDue = sharePerPerson - sp.paid_amount
        let payment_status = newDue <= 0 ? 'Paid' : (sp.paid_amount > 0 ? 'Partial' : 'Unpaid')
        
        await db.sessionPlayer.update({
          where: { id: sp.id },
          data: {
            share_amount: sharePerPerson,
            due_amount: newDue > 0 ? newDue : 0,
            payment_status
          }
        })
      }
    }

    revalidatePath(`/dashboard/sessions/${sessionId}`)
    return { success: true }

  } catch (error: any) {
    if (error.code === 'P2002') {
      return { error: 'Some players are already in this session.' }
    }
    return { error: error.message }
  }
}

export async function updatePayment(sessionPlayerId: string, addedAmount: number) {
  try {
    const sp = await db.sessionPlayer.findUnique({ where: { id: sessionPlayerId }, include: { session: true }})
    if (!sp) return { error: 'Player session record not found' }

    const newPaidAmount = sp.paid_amount + addedAmount
    const newDue = sp.share_amount - newPaidAmount
    let payment_status = newDue <= 0 ? 'Paid' : (newPaidAmount > 0 ? 'Partial' : 'Unpaid')

    await db.sessionPlayer.update({
      where: { id: sessionPlayerId },
      data: {
        paid_amount: newPaidAmount,
        due_amount: newDue > 0 ? newDue : 0,
        payment_status,
        payment_date: newPaidAmount > 0 ? new Date() : null
      }
    })

    revalidatePath(`/dashboard/sessions/${sp.session_id}`)
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
