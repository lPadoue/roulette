import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useRoomStore } from '@/stores/roomStore'
import { useRoom } from '@/hooks/useRoom'
import { useRealtime } from '@/hooks/useRealtime'
import { useWheel } from '@/hooks/useWheel'
import { PageContainer, Header } from '@/components/layout'
import { Button, Card, Input } from '@/components/ui'
import { RoomCode, ParticipantList } from '@/components/room'
import { ChoiceInput, ChoiceList } from '@/components/choices'
import { VotingPanel, VoteResults } from '@/components/voting'
import { Wheel } from '@/components/wheel'
import { MIN_CHOICES_FOR_VOTING } from '@/lib/constants'
import { fadeInUp } from '@/utils/animations'

export function RoomPage() {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const { initialize, isInitialized, userName, setUserName } = useAuthStore()
  const { room, myParticipant, choices, participants, isLoading } = useRoomStore()
  const { loadRoom, joinRoom, updateRoomStatus, leaveRoom } = useRoom()
  const { spin, reset } = useWheel()
  const [loadError, setLoadError] = useState(false)
  const [needsJoin, setNeedsJoin] = useState(false)
  const [joinName, setJoinName] = useState('')
  const [joinError, setJoinError] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)

  useRealtime(room?.id || null)

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (userName) {
      setJoinName(userName)
    }
  }, [userName])

  useEffect(() => {
    if (!code || !isInitialized) return

    const load = async () => {
      const success = await loadRoom(code)
      if (!success) {
        setLoadError(true)
      }
    }

    if (!room || room.code !== code) {
      load()
    }
  }, [code, isInitialized, loadRoom, room])

  useEffect(() => {
    if (room && !isLoading && !myParticipant) {
      setNeedsJoin(true)
    }
  }, [room, isLoading, myParticipant])

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code || !joinName.trim()) return

    setIsJoining(true)
    setJoinError(null)

    try {
      setUserName(joinName.trim())
      const success = await joinRoom(code, joinName.trim())
      if (success) {
        await loadRoom(code)
        setNeedsJoin(false)
      } else {
        setJoinError('Impossible de rejoindre cette room')
      }
    } catch {
      setJoinError('Une erreur est survenue')
    } finally {
      setIsJoining(false)
    }
  }

  const handleLeave = async () => {
    await leaveRoom()
    navigate('/')
  }

  const handleStartVoting = async () => {
    await updateRoomStatus('voting')
  }

  const handleCloseVoting = async () => {
    spin()
  }

  const handleRestart = async () => {
    await reset()
  }

  if (!isInitialized || isLoading) {
    return (
      <PageContainer centered>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full"
        />
      </PageContainer>
    )
  }

  if (loadError || !room) {
    return (
      <PageContainer centered>
        <Card variant="elevated" padding="lg" className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-rose-500/20
                          flex items-center justify-center">
            <svg className="w-8 h-8 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-cream-100 mb-2">Room introuvable</h2>
          <p className="text-cream-400 mb-6">
            Cette room n'existe pas ou a été fermée.
          </p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Retour à l'accueil
          </Button>
        </Card>
      </PageContainer>
    )
  }

  if (needsJoin) {
    return (
      <PageContainer centered>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md mx-auto"
        >
          <Card variant="elevated" padding="lg">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/20
                              flex items-center justify-center">
                <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <h2 className="text-xl font-medium text-cream-100 mb-2">Rejoindre la room</h2>
              <p className="text-cream-400">
                Entrez votre nom pour participer
              </p>
            </div>

            <form onSubmit={handleJoinRoom} className="space-y-4">
              <Input
                label="Votre nom"
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                placeholder="Entrez votre nom"
                autoFocus
              />

              {joinError && (
                <p className="text-sm text-rose-400 text-center">{joinError}</p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={!joinName.trim() || isJoining}
              >
                {isJoining ? 'Connexion...' : 'Rejoindre'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full text-cream-400"
                onClick={() => navigate('/')}
              >
                Retour à l'accueil
              </Button>
            </form>
          </Card>
        </motion.div>
      </PageContainer>
    )
  }

  const isOrganizer = myParticipant?.is_organizer
  const canStartVoting = choices.length >= MIN_CHOICES_FOR_VOTING
  const allVoted = participants.every(p => p.has_voted)

  return (
    <PageContainer>
      <Header />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Participants */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div {...fadeInUp}>
            <Card padding="md">
              <RoomCode code={room.code} />
            </Card>
          </motion.div>

          <motion.div {...fadeInUp} transition={{ delay: 0.1 }}>
            <Card padding="md">
              <ParticipantList />
            </Card>
          </motion.div>

          <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
            <Button
              variant="ghost"
              onClick={handleLeave}
              className="w-full text-cream-400"
            >
              Quitter la room
            </Button>
          </motion.div>
        </div>

        {/* Right column - Main content */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="popLayout">
            {/* Waiting Phase */}
            {room.status === 'waiting' && (
              <motion.div
                key={`waiting-${room.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <Card padding="lg">
                  <ChoiceList />

                  {isOrganizer && (
                    <div className="mt-6 pt-6 border-t border-surface-700">
                      <ChoiceInput />
                    </div>
                  )}
                </Card>

                {isOrganizer && (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleStartVoting}
                    disabled={!canStartVoting}
                    className="w-full"
                  >
                    {canStartVoting
                      ? 'Lancer les votes'
                      : `Ajoutez ${MIN_CHOICES_FOR_VOTING - choices.length} choix de plus`
                    }
                  </Button>
                )}

                {!isOrganizer && (
                  <Card padding="md" className="text-center text-cream-400">
                    <p>En attente que l'organisateur lance les votes...</p>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Voting Phase */}
            {room.status === 'voting' && (
              <motion.div
                key={`voting-${room.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <Card padding="lg">
                  <VotingPanel />
                </Card>

                {isOrganizer && (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleCloseVoting}
                    className="w-full"
                  >
                    {allVoted ? 'Lancer la roulette !' : 'Clôturer et lancer'}
                  </Button>
                )}

                {!isOrganizer && (
                  <Card padding="md" className="text-center text-cream-400">
                    <p>Votez puis attendez que l'organisateur lance la roulette</p>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Spinning / Finished Phase */}
            {(room.status === 'spinning' || room.status === 'finished') && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                <Card padding="lg" className="flex flex-col items-center">
                  <Wheel />
                </Card>

                {room.status === 'finished' && (
                  <>
                    <Card padding="lg">
                      <VoteResults />
                    </Card>

                    {isOrganizer && (
                      <Button
                        variant="secondary"
                        size="lg"
                        onClick={handleRestart}
                        className="w-full"
                      >
                        Nouveau tour
                      </Button>
                    )}
                  </>
                )}

                {room.status === 'spinning' && (
                  <Card padding="md" className="text-center">
                    <motion.p
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="text-accent font-medium"
                    >
                      La roulette tourne...
                    </motion.p>
                  </Card>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageContainer>
  )
}
