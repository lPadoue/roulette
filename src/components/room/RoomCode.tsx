import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { formatRoomCode } from '@/utils/roomCode'
import { getRoomShareUrl } from '@/utils/share'

interface RoomCodeProps {
  code: string
}

type CopiedType = 'code' | 'link' | null

export function RoomCode({ code }: RoomCodeProps) {
  const [copied, setCopied] = useState<CopiedType>(null)
  const shareUrl = getRoomShareUrl(code)

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('code')
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied('link')
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  return (
    <div className="space-y-4">
      {/* Code de la room */}
      <div className="text-center">
        <p className="text-xs text-cream-400 uppercase tracking-wider mb-2">
          Code de la room
        </p>
        <p className="font-mono text-2xl font-semibold text-accent tracking-[0.2em]">
          {formatRoomCode(code)}
        </p>
      </div>

      {/* Boutons de copie */}
      <div className="flex gap-2">
        <CopyButton
          onClick={handleCopyCode}
          copied={copied === 'code'}
          label="Code"
        />
        <CopyButton
          onClick={handleCopyLink}
          copied={copied === 'link'}
          label="Lien"
        />
      </div>

      {/* QR Code */}
      <div className="flex flex-col items-center pt-2">
        <p className="text-xs text-cream-400 uppercase tracking-wider mb-3">
          Scanner pour rejoindre
        </p>
        <div className="bg-white p-3 rounded-xl">
          <QRCodeSVG
            value={shareUrl}
            size={128}
            level="M"
            includeMargin={false}
          />
        </div>
      </div>
    </div>
  )
}

interface CopyButtonProps {
  onClick: () => void
  copied: boolean
  label: string
}

function CopyButton({ onClick, copied, label }: CopyButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="flex-1 group relative px-4 py-2.5 bg-surface-800 border border-surface-600 rounded-xl
                 hover:border-accent/50 transition-colors duration-200"
    >
      <div className="flex items-center justify-center gap-2">
        <span className="text-sm text-cream-300">{label}</span>
        <div className="w-5 h-5 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.svg
                key="check"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="w-4 h-4 text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </motion.svg>
            ) : (
              <motion.svg
                key="copy"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="w-4 h-4 text-cream-400 group-hover:text-accent transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </motion.svg>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.button>
  )
}
