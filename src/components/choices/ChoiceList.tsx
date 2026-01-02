import { motion, AnimatePresence } from 'framer-motion'
import { useRoomStore } from '@/stores/roomStore'
import { ChoiceCard } from './ChoiceCard'
import { Badge } from '@/components/ui'
import { MIN_CHOICES_FOR_VOTING } from '@/lib/constants'

export function ChoiceList() {
  const { choices } = useRoomStore()

  const sortedChoices = [...choices].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )

  const needsMoreChoices = choices.length < MIN_CHOICES_FOR_VOTING

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-cream-300 uppercase tracking-wider">
          Choix proposés
        </h3>
        <div className="flex items-center gap-2">
          {needsMoreChoices && (
            <Badge variant="warning" size="sm">
              Min. {MIN_CHOICES_FOR_VOTING} requis
            </Badge>
          )}
          <Badge variant="neutral" size="sm">
            {choices.length}
          </Badge>
        </div>
      </div>

      {choices.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-12 text-center"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-800
                          flex items-center justify-center">
            <svg className="w-8 h-8 text-cream-400/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-cream-400/60 text-sm">
            Aucun choix pour l'instant
          </p>
          <p className="text-cream-400/40 text-xs mt-1">
            L'organisateur doit ajouter des options
          </p>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-2">
          <AnimatePresence mode="popLayout">
            {sortedChoices.map((choice, index) => (
              <ChoiceCard key={choice.id} choice={choice} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
