import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { VoteButton } from './VoteButton'
import { useVoting } from '@/hooks/useVoting'
import type { Choice, VoteType } from '@/lib/types'

interface VotingCardProps {
  choice: Choice
  index: number
}

const voteTypes: VoteType[] = ['plus_plus', 'plus', 'minus']

export const VotingCard = forwardRef<HTMLDivElement, VotingCardProps>(
  function VotingCard({ choice, index }, ref) {
    const { castVote, revokeVote, getMyVoteForChoice, hasVotedForType } = useVoting()

    const myVoteOnThis = getMyVoteForChoice(choice.id)

    const handleVote = async (voteType: VoteType) => {
      if (myVoteOnThis === voteType) {
        await revokeVote(voteType)
      } else {
        await castVote(choice.id, voteType)
      }
    }

    return (
      <motion.div
        ref={ref}
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className={`
          flex items-center gap-4 px-5 py-4 rounded-xl border transition-colors
          ${myVoteOnThis
            ? 'bg-surface-700/50 border-accent/30'
            : 'bg-surface-800/50 border-surface-700/50'
          }
        `}
      >
        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center
                        text-sm font-mono font-medium text-accent flex-shrink-0">
          {index + 1}
        </div>

        <p className="flex-1 text-cream-100 font-medium min-w-0 truncate">
          {choice.label}
        </p>

        <div className="flex items-center gap-2 flex-shrink-0">
          {voteTypes.map((voteType) => (
            <VoteButton
              key={voteType}
              voteType={voteType}
              isSelected={myVoteOnThis === voteType}
              isUsed={hasVotedForType(voteType)}
              onClick={() => handleVote(voteType)}
            />
          ))}
        </div>
      </motion.div>
    )
  }
)
