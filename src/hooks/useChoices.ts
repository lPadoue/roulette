import { useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useRoomStore } from '@/stores/roomStore'
import type { Choice } from '@/lib/types'

export function useChoices() {
  const { room, addChoice, removeChoice, setError } = useRoomStore()

  const createChoice = useCallback(async (label: string): Promise<boolean> => {
    if (!room) {
      setError('No active room')
      return false
    }

    try {
      const { data: choice, error } = await supabase
        .from('choices')
        .insert({
          room_id: room.id,
          label: label.trim(),
        })
        .select()
        .single()

      if (error) throw error

      addChoice(choice as Choice)
      return true
    } catch (error) {
      console.error('Create choice error:', error)
      setError('Failed to add choice')
      return false
    }
  }, [room, addChoice, setError])

  const deleteChoice = useCallback(async (choiceId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('choices')
        .delete()
        .eq('id', choiceId)

      if (error) throw error

      removeChoice(choiceId)
      return true
    } catch (error) {
      console.error('Delete choice error:', error)
      setError('Failed to remove choice')
      return false
    }
  }, [removeChoice, setError])

  return {
    createChoice,
    deleteChoice,
  }
}
