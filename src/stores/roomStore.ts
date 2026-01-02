import { create } from 'zustand'
import type { Room, Participant, Choice, Vote, VoteType, ChoiceWithWeight } from '@/lib/types'
import { calculateWeights } from '@/utils/probability'

interface RoomState {
  room: Room | null
  participants: Participant[]
  choices: Choice[]
  votes: Vote[]
  myParticipant: Participant | null
  myVotes: Map<VoteType, string>
  isLoading: boolean
  error: string | null

  setRoom: (room: Room | null) => void
  setParticipants: (participants: Participant[]) => void
  addParticipant: (participant: Participant) => void
  removeParticipant: (id: string) => void
  updateParticipant: (id: string, updates: Partial<Participant>) => void
  setMyParticipant: (participant: Participant | null) => void
  setChoices: (choices: Choice[]) => void
  addChoice: (choice: Choice) => void
  removeChoice: (id: string) => void
  setVotes: (votes: Vote[]) => void
  addVote: (vote: Vote) => void
  removeVote: (voteType: VoteType) => void
  removeVoteById: (id: string) => void
  setMyVote: (voteType: VoteType, choiceId: string) => void
  clearMyVote: (voteType: VoteType) => void
  getChoicesWithWeights: () => ChoiceWithWeight[]
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  room: null,
  participants: [],
  choices: [],
  votes: [],
  myParticipant: null,
  myVotes: new Map<VoteType, string>(),
  isLoading: false,
  error: null,
}

export const useRoomStore = create<RoomState>((set, get) => ({
  ...initialState,

  setRoom: (room) => set({ room }),

  setParticipants: (participants) => set({ participants }),

  addParticipant: (participant) =>
    set((state) => ({
      participants: [...state.participants.filter(p => p.id !== participant.id), participant],
    })),

  removeParticipant: (id) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.id !== id),
    })),

  updateParticipant: (id, updates) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),

  setMyParticipant: (participant) => set({ myParticipant: participant }),

  setChoices: (choices) => set({ choices }),

  addChoice: (choice) =>
    set((state) => ({
      choices: [...state.choices.filter(c => c.id !== choice.id), choice],
    })),

  removeChoice: (id) =>
    set((state) => ({
      choices: state.choices.filter((c) => c.id !== id),
    })),

  setVotes: (votes) => set({ votes }),

  addVote: (vote) =>
    set((state) => ({
      votes: [...state.votes.filter(v => v.id !== vote.id), vote],
    })),

  removeVote: (voteType) =>
    set((state) => {
      const myParticipant = state.myParticipant
      if (!myParticipant) return state

      return {
        votes: state.votes.filter(
          (v) => !(v.participant_id === myParticipant.id && v.vote_type === voteType)
        ),
      }
    }),

  removeVoteById: (id) =>
    set((state) => ({
      votes: state.votes.filter((v) => v.id !== id),
    })),

  setMyVote: (voteType, choiceId) =>
    set((state) => {
      const newVotes = new Map(state.myVotes)
      newVotes.set(voteType, choiceId)
      return { myVotes: newVotes }
    }),

  clearMyVote: (voteType) =>
    set((state) => {
      const newVotes = new Map(state.myVotes)
      newVotes.delete(voteType)
      return { myVotes: newVotes }
    }),

  getChoicesWithWeights: () => {
    const { choices, votes } = get()
    return calculateWeights(choices, votes)
  },

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}))
