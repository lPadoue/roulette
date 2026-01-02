import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRoomStore } from '@/stores/roomStore'
import { supabase } from '@/lib/supabase'
import { VOTE_LABELS } from '@/lib/constants'
import { staggerContainer, staggerItem } from '@/utils/animations'
import type { Vote } from '@/lib/types'

export function VoteResults() {
  const { getChoicesWithWeights, room, choices, setVotes } = useRoomStore()

  // Reload votes from DB to ensure we have all votes from all participants
  useEffect(() => {
    const loadVotes = async () => {
      const choiceIds = choices.map(c => c.id)
      if (choiceIds.length === 0) return

      const { data: votes } = await supabase
        .from('votes')
        .select('*')
        .in('choice_id', choiceIds)

      if (votes) {
        setVotes(votes as Vote[])
      }
    }

    loadVotes()
  }, [choices, setVotes])

  const weights = getChoicesWithWeights()

  const sortedWeights = [...weights].sort((a, b) => b.percentage - a.percentage)
  const winnerId = room?.winner_id

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-cream-300 uppercase tracking-wider">
        Résultats des votes
      </h3>

      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-3"
      >
        {sortedWeights.map((choice, index) => {
          const isWinner = choice.id === winnerId

          return (
            <motion.div
              key={choice.id}
              variants={staggerItem}
              className={`
                relative overflow-hidden rounded-xl border p-4
                ${isWinner
                  ? 'bg-accent/10 border-accent/50'
                  : 'bg-surface-800/50 border-surface-700/50'
                }
              `}
            >
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-surface-700 flex items-center justify-center
                                   text-xs font-mono text-cream-400">
                    {index + 1}
                  </span>
                  <span className={`font-medium ${isWinner ? 'text-accent' : 'text-cream-100'}`}>
                    {choice.label}
                  </span>
                  {isWinner && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-xl"
                    >
                      🎉
                    </motion.span>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-xs">
                    {choice.voteCount.plus_plus > 0 && (
                      <span className="text-emerald-400">
                        {VOTE_LABELS.plus_plus}{choice.voteCount.plus_plus}
                      </span>
                    )}
                    {choice.voteCount.plus > 0 && (
                      <span className="text-sky-400">
                        {VOTE_LABELS.plus}{choice.voteCount.plus}
                      </span>
                    )}
                    {choice.voteCount.minus > 0 && (
                      <span className="text-rose-400">
                        {VOTE_LABELS.minus}{choice.voteCount.minus}
                      </span>
                    )}
                  </div>

                  <span className={`font-mono font-bold text-lg
                    ${isWinner ? 'text-accent' : 'text-cream-200'}`}>
                    {choice.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>

              <motion.div
                className={`absolute inset-y-0 left-0 ${isWinner ? 'bg-accent/20' : 'bg-surface-700/50'}`}
                initial={{ width: 0 }}
                animate={{ width: `${choice.percentage}%` }}
                transition={{ delay: 0.2 + index * 0.1, duration: 0.6, ease: 'easeOut' }}
              />
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}
