import { motion } from 'framer-motion'
import { useRoomStore } from '@/stores/roomStore'
import { formatRoomCode } from '@/utils/roomCode'
import { Badge } from '@/components/ui'

const statusLabels = {
  waiting: 'Configuration',
  voting: 'Vote en cours',
  spinning: 'Tirage...',
  finished: 'Terminé',
}

const statusVariants = {
  waiting: 'neutral',
  voting: 'warning',
  spinning: 'accent',
  finished: 'success',
} as const

export function Header() {
  const { room, myParticipant } = useRoomStore()

  if (!room) return null

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-surface-700"
    >
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-cream-100 flex items-center gap-3">
            <span className="font-mono text-accent tracking-wider">
              {formatRoomCode(room.code)}
            </span>
          </h1>
          <p className="text-sm text-cream-400 mt-1">
            {myParticipant?.is_organizer ? 'Organisateur' : 'Participant'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant={statusVariants[room.status]}>
          {statusLabels[room.status]}
        </Badge>
      </div>
    </motion.header>
  )
}
