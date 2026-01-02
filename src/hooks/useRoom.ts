import { useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useRoomStore } from '@/stores/roomStore'
import { useAuthStore } from '@/stores/authStore'
import { generateRoomCode } from '@/utils/roomCode'
import type { RoomStatus, Room, Participant, Choice, Vote } from '@/lib/types'

export function useRoom() {
  const { user } = useAuthStore()
  const {
    setRoom,
    setParticipants,
    setChoices,
    setVotes,
    setMyParticipant,
    setLoading,
    setError,
    reset,
  } = useRoomStore()

  const createRoom = useCallback(async (name: string): Promise<string | null> => {
    if (!user) {
      setError('User not authenticated')
      return null
    }

    setLoading(true)
    setError(null)

    try {
      const code = generateRoomCode()

      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({
          code,
          organizer_id: user.id,
          status: 'waiting',
          winner_id: null,
        })
        .select()
        .single()

      if (roomError) throw roomError

      const { data: participant, error: participantError } = await supabase
        .from('participants')
        .insert({
          room_id: (room as Room).id,
          user_id: user.id,
          user_name: name,
          is_organizer: true,
          has_voted: false,
        })
        .select()
        .single()

      if (participantError) throw participantError

      setRoom(room as Room)
      setMyParticipant(participant as Participant)
      setParticipants([participant as Participant])

      return code
    } catch (error) {
      console.error('Create room error:', error)
      setError('Failed to create room')
      return null
    } finally {
      setLoading(false)
    }
  }, [user, setRoom, setMyParticipant, setParticipants, setLoading, setError])

  const joinRoom = useCallback(async (code: string, name: string): Promise<boolean> => {
    if (!user) {
      setError('User not authenticated')
      return false
    }

    setLoading(true)
    setError(null)

    try {
      const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '')

      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', cleanCode)
        .single()

      if (roomError || !room) {
        setError('Room not found')
        return false
      }

      const typedRoom = room as Room

      if (typedRoom.status !== 'waiting') {
        setError('Room is no longer accepting participants')
        return false
      }

      const { data: existingParticipant } = await supabase
        .from('participants')
        .select('*')
        .eq('room_id', typedRoom.id)
        .eq('user_id', user.id)
        .single()

      if (existingParticipant) {
        return true
      }

      const { error: participantError } = await supabase
        .from('participants')
        .insert({
          room_id: typedRoom.id,
          user_id: user.id,
          user_name: name,
          is_organizer: false,
          has_voted: false,
        })

      if (participantError) throw participantError

      return true
    } catch (error) {
      console.error('Join room error:', error)
      setError('Failed to join room')
      return false
    } finally {
      setLoading(false)
    }
  }, [user, setLoading, setError])

  const loadRoom = useCallback(async (code: string): Promise<boolean> => {
    if (!user) return false

    setLoading(true)

    try {
      const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '')

      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', cleanCode)
        .single()

      if (roomError || !room) return false

      const typedRoom = room as Room

      const { data: choicesData } = await supabase
        .from('choices')
        .select('id')
        .eq('room_id', typedRoom.id)

      const choiceIds = (choicesData || []).map((c: { id: string }) => c.id)

      const [participantsResult, choicesResult, votesResult] = await Promise.all([
        supabase.from('participants').select('*').eq('room_id', typedRoom.id),
        supabase.from('choices').select('*').eq('room_id', typedRoom.id).order('created_at'),
        choiceIds.length > 0
          ? supabase.from('votes').select('*').in('choice_id', choiceIds)
          : Promise.resolve({ data: [] }),
      ])

      setRoom(typedRoom)
      setParticipants((participantsResult.data || []) as Participant[])
      setChoices((choicesResult.data || []) as Choice[])
      setVotes((votesResult.data || []) as Vote[])

      const myParticipant = (participantsResult.data as Participant[] || []).find(
        (p: Participant) => p.user_id === user.id
      )
      if (myParticipant) {
        setMyParticipant(myParticipant)
      }

      return true
    } catch (error) {
      console.error('Load room error:', error)
      return false
    } finally {
      setLoading(false)
    }
  }, [user, setRoom, setParticipants, setChoices, setVotes, setMyParticipant, setLoading])

  const updateRoomStatus = useCallback(async (status: RoomStatus, winnerId?: string): Promise<boolean> => {
    const room = useRoomStore.getState().room
    if (!room) return false

    try {
      // When starting a new round, delete all votes and reset has_voted flags
      if (status === 'waiting') {
        // Get ALL choice IDs for this room from DB (not just local store)
        const { data: allChoices } = await supabase
          .from('choices')
          .select('id')
          .eq('room_id', room.id)

        if (allChoices && allChoices.length > 0) {
          const allChoiceIds = allChoices.map(c => c.id)
          // Delete all votes for all choices in this room
          await supabase
            .from('votes')
            .delete()
            .in('choice_id', allChoiceIds)
        }

        // Reset has_voted for all participants
        await supabase
          .from('participants')
          .update({ has_voted: false })
          .eq('room_id', room.id)

        // Clear votes and myVotes locally
        setVotes([])
        useRoomStore.setState({ myVotes: new Map() })
      }

      const { error } = await supabase
        .from('rooms')
        .update({ status, winner_id: winnerId || null })
        .eq('id', room.id)

      if (error) throw error

      // Update room status locally for immediate feedback
      // The organizer already has correct choices locally (they just modified them)
      // Participants will reload via realtime subscription
      setRoom({ ...room, status, winner_id: winnerId || null })

      return true
    } catch (error) {
      console.error('Update room status error:', error)
      return false
    }
  }, [setRoom, setVotes])

  const leaveRoom = useCallback(async (): Promise<void> => {
    reset()
  }, [reset])

  return {
    createRoom,
    joinRoom,
    loadRoom,
    updateRoomStatus,
    leaveRoom,
  }
}
