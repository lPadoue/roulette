import { useState, useCallback, useEffect, useRef } from 'react'
import { useRoomStore } from '@/stores/roomStore'
import { useRoom } from './useRoom'
import { supabase } from '@/lib/supabase'
import { selectWeightedRandom, getRotationForChoice } from '@/utils/probability'
import type { ChoiceWithWeight, Vote } from '@/lib/types'

interface UseWheelReturn {
  isSpinning: boolean
  rotation: number
  winner: ChoiceWithWeight | null
  spin: () => Promise<void>
  reset: () => void
}

export function useWheel(): UseWheelReturn {
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [winner, setWinner] = useState<ChoiceWithWeight | null>(null)
  const lastStatusRef = useRef<string | null>(null)
  const baseRotationRef = useRef(0)

  const { getChoicesWithWeights, room } = useRoomStore()
  const { updateRoomStatus } = useRoom()

  // React to room status changes (for all clients)
  useEffect(() => {
    if (!room) return

    const prevStatus = lastStatusRef.current
    lastStatusRef.current = room.status

    // When status changes to 'spinning' and we have a winner_id
    if (room.status === 'spinning' && room.winner_id && prevStatus !== 'spinning') {
      const weights = getChoicesWithWeights()
      const targetRotation = baseRotationRef.current + getRotationForChoice(weights, room.winner_id, 5)

      setIsSpinning(true)
      setRotation(targetRotation)
      baseRotationRef.current = targetRotation

      // Set winner after animation completes
      setTimeout(() => {
        const winnerChoice = weights.find(w => w.id === room.winner_id)
        if (winnerChoice) {
          setWinner(winnerChoice)
        }
        setIsSpinning(false)
      }, 5000)
    }

    // Reset when going back to waiting
    if (room.status === 'waiting' && prevStatus === 'finished') {
      setWinner(null)
      setRotation(0)
      baseRotationRef.current = 0
      setIsSpinning(false)
    }
  }, [room?.status, room?.winner_id, getChoicesWithWeights])

  const spin = useCallback(async () => {
    const { choices, setVotes } = useRoomStore.getState()

    if (choices.length < 2) {
      console.error('Not enough choices to spin')
      return
    }

    // Reload votes from DB to ensure we have all participant votes
    const choiceIds = choices.map(c => c.id)
    const { data: votes } = await supabase
      .from('votes')
      .select('*')
      .in('choice_id', choiceIds)

    if (votes) {
      setVotes(votes as Vote[])
    }

    // Now calculate weights with fresh votes
    const weights = getChoicesWithWeights()

    // Select winner and start spinning with winner_id already set
    const selectedChoice = selectWeightedRandom(weights)
    await updateRoomStatus('spinning', selectedChoice.id)

    // After animation, update status to finished
    setTimeout(async () => {
      await updateRoomStatus('finished', selectedChoice.id)
    }, 5000)
  }, [getChoicesWithWeights, updateRoomStatus])

  const reset = useCallback(async () => {
    await updateRoomStatus('waiting')
  }, [updateRoomStatus])

  return {
    isSpinning,
    rotation,
    winner,
    spin,
    reset,
  }
}
