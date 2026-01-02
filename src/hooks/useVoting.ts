import { useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useRoomStore } from '@/stores/roomStore'
import type { VoteType, Vote } from '@/lib/types'

export function useVoting() {
  const {
    myParticipant,
    myVotes,
    votes,
    setMyVote,
    clearMyVote,
    addVote,
    removeVote,
    updateParticipant,
    setError,
  } = useRoomStore()

  const castVote = useCallback(async (
    choiceId: string,
    voteType: VoteType
  ): Promise<boolean> => {
    if (!myParticipant) {
      setError('Not a participant')
      return false
    }

    const existingChoiceForType = myVotes.get(voteType)
    if (existingChoiceForType) {
      const existingVote = votes.find(
        v => v.participant_id === myParticipant.id && v.vote_type === voteType
      )
      if (existingVote) {
        await supabase.from('votes').delete().eq('id', existingVote.id)
        removeVote(voteType)
        clearMyVote(voteType)
      }
    }

    const hasVoteOnChoice = [...myVotes.values()].includes(choiceId)
    if (hasVoteOnChoice) {
      setError('You already have a vote on this choice')
      return false
    }

    try {
      const { data: vote, error } = await supabase
        .from('votes')
        .insert({
          choice_id: choiceId,
          participant_id: myParticipant.id,
          vote_type: voteType,
        })
        .select()
        .single()

      if (error) throw error

      addVote(vote as Vote)
      setMyVote(voteType, choiceId)

      const hasAllVotes = myVotes.size >= 2
      if (hasAllVotes && !myParticipant.has_voted) {
        await supabase
          .from('participants')
          .update({ has_voted: true })
          .eq('id', myParticipant.id)
        updateParticipant(myParticipant.id, { has_voted: true })
      }

      return true
    } catch (error) {
      console.error('Cast vote error:', error)
      setError('Failed to cast vote')
      return false
    }
  }, [myParticipant, myVotes, votes, addVote, setMyVote, removeVote, updateParticipant, setError])

  const revokeVote = useCallback(async (voteType: VoteType): Promise<boolean> => {
    if (!myParticipant) return false

    try {
      const existingVote = votes.find(
        v => v.participant_id === myParticipant.id && v.vote_type === voteType
      )

      if (existingVote) {
        await supabase.from('votes').delete().eq('id', existingVote.id)
      }

      removeVote(voteType)
      clearMyVote(voteType)

      if (myParticipant.has_voted) {
        await supabase
          .from('participants')
          .update({ has_voted: false })
          .eq('id', myParticipant.id)
        updateParticipant(myParticipant.id, { has_voted: false })
      }

      return true
    } catch (error) {
      console.error('Revoke vote error:', error)
      return false
    }
  }, [myParticipant, votes, removeVote, clearMyVote, updateParticipant])

  const getMyVoteForChoice = useCallback((choiceId: string): VoteType | null => {
    for (const [voteType, id] of myVotes.entries()) {
      if (id === choiceId) return voteType
    }
    return null
  }, [myVotes])

  const hasVotedForType = useCallback((voteType: VoteType): boolean => {
    return myVotes.has(voteType)
  }, [myVotes])

  return {
    castVote,
    revokeVote,
    getMyVoteForChoice,
    hasVotedForType,
    myVotes,
  }
}
