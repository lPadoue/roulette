import { motion } from 'framer-motion'
import type { VoteType } from '@/lib/types'
import { VOTE_LABELS } from '@/lib/constants'

interface VoteButtonProps {
  voteType: VoteType
  isSelected: boolean
  isUsed: boolean
  onClick: () => void
  disabled?: boolean
}

const voteStyles: Record<VoteType, { bg: string; text: string; border: string; glow: string }> = {
  plus_plus: {
    bg: 'bg-emerald-500/20',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    glow: 'shadow-emerald-500/20',
  },
  plus: {
    bg: 'bg-sky-500/20',
    text: 'text-sky-400',
    border: 'border-sky-500/30',
    glow: 'shadow-sky-500/20',
  },
  minus: {
    bg: 'bg-rose-500/20',
    text: 'text-rose-400',
    border: 'border-rose-500/30',
    glow: 'shadow-rose-500/20',
  },
}

export function VoteButton({
  voteType,
  isSelected,
  isUsed,
  onClick,
  disabled = false,
}: VoteButtonProps) {
  const style = voteStyles[voteType]
  const isDisabled = disabled || (isUsed && !isSelected)

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      whileHover={!isDisabled ? { scale: 1.1 } : undefined}
      whileTap={!isDisabled ? { scale: 0.95 } : undefined}
      className={`
        relative w-10 h-10 rounded-xl font-mono font-bold text-sm
        border-2 transition-all duration-200
        ${isSelected
          ? `${style.bg} ${style.text} ${style.border} shadow-lg ${style.glow}`
          : isDisabled
            ? 'bg-surface-800 text-cream-400/30 border-surface-700 cursor-not-allowed'
            : `bg-surface-800 ${style.text} border-surface-600 hover:${style.border}`
        }
      `}
    >
      <span className="relative z-10">{VOTE_LABELS[voteType]}</span>
      {isSelected && (
        <motion.div
          layoutId={`vote-indicator-${voteType}`}
          className={`absolute inset-0 rounded-xl ${style.bg} ${style.border} border-2`}
          initial={false}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}
    </motion.button>
  )
}
