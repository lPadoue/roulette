import { motion, AnimatePresence } from 'framer-motion'
import { useRoomStore } from '@/stores/roomStore'
import { Badge } from '@/components/ui'
import { staggerContainer, staggerItem } from '@/utils/animations'

export function ParticipantList() {
  const { participants, room } = useRoomStore()

  const sortedParticipants = [...participants].sort((a, b) => {
    if (a.is_organizer) return -1
    if (b.is_organizer) return 1
    return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime()
  })

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-cream-300 uppercase tracking-wider">
          Participants
        </h3>
        <Badge variant="neutral" size="sm">
          {participants.length}
        </Badge>
      </div>

      <motion.ul
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-2"
      >
        <AnimatePresence mode="popLayout">
          {sortedParticipants.map((participant) => (
            <motion.li
              key={participant.id}
              variants={staggerItem}
              layout
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3 px-4 py-3 bg-surface-800/50 rounded-xl
                         border border-surface-700/50"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/30 to-accent/10
                              flex items-center justify-center text-sm font-medium text-accent">
                {participant.user_name.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-cream-100 truncate">
                  {participant.user_name}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {participant.is_organizer && (
                  <Badge variant="accent" size="sm">Orga</Badge>
                )}
                {room?.status === 'voting' && (
                  participant.has_voted ? (
                    <Badge variant="success" size="sm">A voté</Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">Vote...</Badge>
                  )
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  )
}
