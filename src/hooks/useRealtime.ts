import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRoomStore } from '@/stores/roomStore'
import { useAuthStore } from '@/stores/authStore'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Room, Participant, Choice, Vote } from '@/lib/types'

export function useRealtime(roomId: string | null) {
  const channelRef = useRef<RealtimeChannel | null>(null)
  const { user } = useAuthStore()
  const {
    setRoom,
    setChoices,
    setVotes,
    addParticipant,
    removeParticipant,
    addChoice,
    removeChoice,
    addVote,
    removeVoteById,
    setMyVote,
  } = useRoomStore()

  useEffect(() => {
    if (!roomId) return

    // Helper to reload all choices and votes for the room
    const reloadChoicesAndVotes = async () => {
      const { data: choicesData } = await supabase
        .from('choices')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at')

      const choices = (choicesData || []) as Choice[]
      setChoices(choices)

      const choiceIds = choices.map(c => c.id)
      if (choiceIds.length > 0) {
        const { data: votes } = await supabase
          .from('votes')
          .select('*')
          .in('choice_id', choiceIds)

        if (votes) {
          setVotes(votes as Vote[])
        }
      } else {
        setVotes([])
      }
    }

    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rooms',
          filter: `id=eq.${roomId}`,
        },
        async (payload) => {
          if (payload.eventType === 'UPDATE') {
            const newRoom = payload.new as Room
            const oldRoom = useRoomStore.getState().room
            const myParticipant = useRoomStore.getState().myParticipant
            const isOrganizer = myParticipant?.is_organizer === true

            // Only reload for participants (not organizer) on status transition
            // The organizer already has the correct local state from updateRoomStatus
            // This prevents race conditions between the two reloads
            if (oldRoom?.status !== newRoom.status && !isOrganizer) {
              await reloadChoicesAndVotes()
            }

            // Reset myVotes when going back to waiting (new round) for everyone
            if (oldRoom?.status !== newRoom.status && newRoom.status === 'waiting') {
              useRoomStore.setState({ myVotes: new Map() })
            }

            setRoom(newRoom)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'participants',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            addParticipant(payload.new as Participant)
          } else if (payload.eventType === 'DELETE') {
            removeParticipant((payload.old as { id: string }).id)
          } else if (payload.eventType === 'UPDATE') {
            addParticipant(payload.new as Participant)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'choices',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            addChoice(payload.new as Choice)
          } else if (payload.eventType === 'DELETE') {
            removeChoice((payload.old as { id: string }).id)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'votes',
        },
        async (payload) => {
          if (payload.eventType === 'INSERT') {
            const vote = payload.new as Vote

            const { data: choice } = await supabase
              .from('choices')
              .select('room_id')
              .eq('id', vote.choice_id)
              .single()

            const typedChoice = choice as { room_id: string } | null

            if (typedChoice?.room_id === roomId) {
              addVote(vote)

              const { data: participant } = await supabase
                .from('participants')
                .select('user_id')
                .eq('id', vote.participant_id)
                .single()

              const typedParticipant = participant as { user_id: string } | null

              if (typedParticipant?.user_id === user?.id) {
                setMyVote(vote.vote_type as Vote['vote_type'], vote.choice_id)
              }
            }
          } else if (payload.eventType === 'DELETE') {
            const oldVote = payload.old as { id: string }
            removeVoteById(oldVote.id)
          }
        }
      )
      .subscribe()

    channelRef.current = channel

    return () => {
      channel.unsubscribe()
      channelRef.current = null
    }
  }, [roomId, user?.id, setRoom, setChoices, setVotes, addParticipant, removeParticipant, addChoice, removeChoice, addVote, removeVoteById, setMyVote])

  return channelRef.current
}
