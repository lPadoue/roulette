import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useRoom } from '@/hooks/useRoom'
import { PageContainer } from '@/components/layout'
import { Button, Input, Card } from '@/components/ui'
import { isValidRoomCode } from '@/utils/roomCode'
import { fadeInUp, staggerContainer, staggerItem } from '@/utils/animations'

export function HomePage() {
  const navigate = useNavigate()
  const { initialize, isInitialized, userName, setUserName } = useAuthStore()
  const { createRoom, joinRoom } = useRoom()

  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose')
  const [name, setName] = useState(userName || '')
  const [roomCode, setRoomCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    initialize()
  }, [initialize])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Entrez votre nom')
      return
    }

    setIsLoading(true)
    setError(null)
    setUserName(name.trim())

    const code = await createRoom(name.trim())
    if (code) {
      navigate(`/room/${code}`)
    } else {
      setError('Erreur lors de la création')
    }
    setIsLoading(false)
  }

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Entrez votre nom')
      return
    }
    if (!isValidRoomCode(roomCode)) {
      setError('Code invalide (6 caractères)')
      return
    }

    setIsLoading(true)
    setError(null)
    setUserName(name.trim())

    const success = await joinRoom(roomCode, name.trim())
    if (success) {
      navigate(`/room/${roomCode.toUpperCase().replace(/[^A-Z0-9]/g, '')}`)
    } else {
      setError('Room introuvable ou fermée')
    }
    setIsLoading(false)
  }

  if (!isInitialized) {
    return (
      <PageContainer centered>
        <div className="flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full"
          />
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer centered>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="w-full max-w-md mx-auto"
      >
        {/* Logo & Title */}
        <motion.div variants={staggerItem} className="text-center mb-12">
          <motion.div
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-accent/20 to-accent/5
                       border border-accent/30 flex items-center justify-center"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <svg className="w-10 h-10 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
              <circle cx="12" cy="12" r="3" strokeWidth="1.5" />
              <line x1="12" y1="2" x2="12" y2="6" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="12" y1="18" x2="12" y2="22" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="2" y1="12" x2="6" y2="12" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="18" y1="12" x2="22" y2="12" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </motion.div>

          <h1 className="text-display-sm font-semibold text-cream-100 mb-2">
            Decision Roulette
          </h1>
          <p className="text-cream-400">
            Prenez des décisions ensemble, laissez le sort choisir
          </p>
        </motion.div>

        {/* Mode Selection */}
        {mode === 'choose' && (
          <motion.div variants={staggerItem} className="space-y-4">
            <Card
              variant="elevated"
              padding="lg"
              className="cursor-pointer hover:border-accent/50 transition-colors"
              onClick={() => setMode('create')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-medium text-cream-100">Créer une room</h2>
                  <p className="text-sm text-cream-400">Organisez un nouveau vote</p>
                </div>
              </div>
            </Card>

            <Card
              variant="elevated"
              padding="lg"
              className="cursor-pointer hover:border-accent/50 transition-colors"
              onClick={() => setMode('join')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-surface-700 flex items-center justify-center">
                  <svg className="w-6 h-6 text-cream-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-medium text-cream-100">Rejoindre</h2>
                  <p className="text-sm text-cream-400">Avec un code d'invitation</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Create Form */}
        {mode === 'create' && (
          <motion.div variants={fadeInUp} initial="initial" animate="animate">
            <Card variant="elevated" padding="lg">
              <form onSubmit={handleCreate} className="space-y-6">
                <div className="text-center mb-2">
                  <h2 className="text-lg font-medium text-cream-100">Créer une room</h2>
                </div>

                <Input
                  label="Votre nom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Comment vous appeler ?"
                  maxLength={30}
                  autoFocus
                  error={error && !name.trim() ? error : undefined}
                />

                {error && name.trim() && (
                  <p className="text-sm text-rose-400">{error}</p>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => { setMode('choose'); setError(null) }}
                    className="flex-1"
                  >
                    Retour
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isLoading}
                    className="flex-1"
                  >
                    Créer
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}

        {/* Join Form */}
        {mode === 'join' && (
          <motion.div variants={fadeInUp} initial="initial" animate="animate">
            <Card variant="elevated" padding="lg">
              <form onSubmit={handleJoin} className="space-y-6">
                <div className="text-center mb-2">
                  <h2 className="text-lg font-medium text-cream-100">Rejoindre une room</h2>
                </div>

                <Input
                  label="Code de la room"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="ABC123"
                  maxLength={7}
                  className="font-mono text-center text-xl tracking-[0.2em] uppercase"
                  autoFocus
                />

                <Input
                  label="Votre nom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Comment vous appeler ?"
                  maxLength={30}
                />

                {error && (
                  <p className="text-sm text-rose-400">{error}</p>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => { setMode('choose'); setError(null) }}
                    className="flex-1"
                  >
                    Retour
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isLoading}
                    className="flex-1"
                  >
                    Rejoindre
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </PageContainer>
  )
}
