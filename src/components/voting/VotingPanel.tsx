import { motion, AnimatePresence } from 'framer-motion'
import { useRoomStore } from '@/stores/roomStore'
import { useVoting } from '@/hooks/useVoting'
import { VotingCard } from './VotingCard'
import { Badge } from '@/components/ui'
import { VOTE_LABELS } from '@/lib/constants'
import type { VoteType } from '@/lib/types'

const voteTypes: VoteType[] = ['plus_plus', 'plus', 'minus']

const voteDescriptions: Record<VoteType, string> = {
  plus_plus: 'Boost important (+3)',
  plus: 'Boost modéré (+1)',
  minus: 'Malus (-2)',
}

export function VotingPanel() {
  const { choices } = useRoomStore()
  const { hasVotedForType, myVotes } = useVoting()

  const sortedChoices = [...choices].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )

  const votesUsed = myVotes.size
  const totalVotes = voteTypes.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-medium text-cream-300 uppercase tracking-wider">
            Votez pour influencer les probabilités
          </h3>
          <p className="text-xs text-cream-400/60 mt-1">
            Cliquez sur un bouton pour voter, recliquez pour annuler
          </p>
        </div>

        <Badge variant={votesUsed === totalVotes ? 'success' : 'neutral'}>
          {votesUsed}/{totalVotes} votes
        </Badge>
      </div>

      <div className="flex flex-wrap gap-3 p-4 bg-surface-800/30 rounded-xl border border-surface-700/50">
        {voteTypes.map((voteType) => {
          const isUsed = hasVotedForType(voteType)
          return (
            <div
              key={voteType}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm
                ${isUsed ? 'bg-surface-700 text-cream-100' : 'text-cream-400/60'}`}
            >
              <span className="font-mono font-bold">{VOTE_LABELS[voteType]}</span>
              <span>{voteDescriptions[voteType]}</span>
              {isUsed && (
                <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          )
        })}
      </div>

      <motion.div layout className="space-y-2">
        <AnimatePresence mode="popLayout">
          {sortedChoices.map((choice, index) => (
            <VotingCard key={choice.id} choice={choice} index={index} />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
