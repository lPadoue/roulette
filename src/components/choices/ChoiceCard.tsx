import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
import { useChoices } from '@/hooks/useChoices'
import { useRoomStore } from '@/stores/roomStore'
import type { Choice } from '@/lib/types'

interface ChoiceCardProps {
  choice: Choice
  index: number
}

export function ChoiceCard({ choice, index }: ChoiceCardProps) {
  const { deleteChoice } = useChoices()
  const { myParticipant, room } = useRoomStore()

  const isOrganizer = myParticipant?.is_organizer
  const isWaiting = room?.status === 'waiting'
  const canDelete = isOrganizer && isWaiting

  const handleDelete = async () => {
    await deleteChoice(choice.id)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group flex items-center gap-4 px-5 py-4 bg-surface-800/50 rounded-xl
                 border border-surface-700/50 hover:border-surface-600 transition-colors"
    >
      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center
                      text-sm font-mono font-medium text-accent">
        {index + 1}
      </div>

      <p className="flex-1 text-cream-100 font-medium">
        {choice.label}
      </p>

      {canDelete && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 text-cream-400 hover:text-rose-400"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </Button>
      )}
    </motion.div>
  )
}
