import { useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRoomStore } from '@/stores/roomStore'
import { useWheel } from '@/hooks/useWheel'
import { supabase } from '@/lib/supabase'
import { celebrationVariants } from '@/utils/animations'
import type { Vote } from '@/lib/types'

const WHEEL_SIZE = 320
const CENTER = WHEEL_SIZE / 2
const RADIUS = 140
const INNER_RADIUS = 50

const SEGMENT_COLORS = [
  { fill: '#1f1f1f', stroke: '#2e2e2e' },
  { fill: '#242424', stroke: '#333333' },
  { fill: '#1a1a1a', stroke: '#2a2a2a' },
  { fill: '#1f1f1f', stroke: '#2e2e2e' },
  { fill: '#242424', stroke: '#333333' },
  { fill: '#1a1a1a', stroke: '#2a2a2a' },
]

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  }
}

function describeArc(
  x: number,
  y: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number
) {
  const outerStart = polarToCartesian(x, y, outerRadius, endAngle)
  const outerEnd = polarToCartesian(x, y, outerRadius, startAngle)
  const innerStart = polarToCartesian(x, y, innerRadius, startAngle)
  const innerEnd = polarToCartesian(x, y, innerRadius, endAngle)

  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'

  return [
    'M', outerStart.x, outerStart.y,
    'A', outerRadius, outerRadius, 0, largeArcFlag, 0, outerEnd.x, outerEnd.y,
    'L', innerStart.x, innerStart.y,
    'A', innerRadius, innerRadius, 0, largeArcFlag, 1, innerEnd.x, innerEnd.y,
    'Z',
  ].join(' ')
}

export function Wheel() {
  const { getChoicesWithWeights, room, choices, setVotes } = useRoomStore()
  const { rotation, isSpinning, winner } = useWheel()

  // Reload votes from DB when wheel is displayed to ensure correct percentages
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

  const segments = useMemo(() => {
    if (weights.length === 0) return []

    let startAngle = 0
    return weights.map((choice, index) => {
      const sweepAngle = (choice.percentage / 100) * 360
      const endAngle = startAngle + sweepAngle
      const midAngle = startAngle + sweepAngle / 2

      const labelRadius = (RADIUS + INNER_RADIUS) / 2 + 10
      const labelPos = polarToCartesian(CENTER, CENTER, labelRadius, midAngle)

      const segment = {
        id: choice.id,
        path: describeArc(CENTER, CENTER, RADIUS, INNER_RADIUS, startAngle, endAngle),
        color: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
        label: choice.label,
        percentage: choice.percentage,
        labelX: labelPos.x,
        labelY: labelPos.y,
        rotation: midAngle,
      }

      startAngle = endAngle
      return segment
    })
  }, [weights])

  const isFinished = room?.status === 'finished'

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Wheel container */}
      <div className="relative">
        {/* Glow effect */}
        <div
          className={`absolute inset-0 rounded-full transition-opacity duration-1000
            ${isSpinning ? 'opacity-100' : 'opacity-0'}`}
          style={{
            background: 'radial-gradient(circle, rgba(232, 168, 83, 0.15) 0%, transparent 70%)',
            transform: 'scale(1.2)',
          }}
        />

        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
          <motion.div
            animate={isSpinning ? { y: [0, 3, 0] } : { y: 0 }}
            transition={{ repeat: isSpinning ? Infinity : 0, duration: 0.2 }}
            className="relative"
          >
            <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
              <path
                d="M12 32L2 8L12 0L22 8L12 32Z"
                fill="#e8a853"
                stroke="#c4894a"
                strokeWidth="1"
              />
            </svg>
          </motion.div>
        </div>

        {/* Wheel SVG */}
        <motion.svg
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
          animate={{ rotate: rotation }}
          transition={{
            duration: 5,
            ease: [0.2, 0.8, 0.3, 1],
          }}
          style={{ transformOrigin: 'center center' }}
          className="relative z-10"
        >
          {/* Outer ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS + 4}
            fill="none"
            stroke="#2e2e2e"
            strokeWidth="2"
          />

          {/* Segments */}
          {segments.map((segment) => (
            <g key={segment.id}>
              <path
                d={segment.path}
                fill={segment.color.fill}
                stroke={segment.color.stroke}
                strokeWidth="1"
                className="transition-all duration-200"
              />

              {/* Segment label */}
              {segment.percentage > 8 && (
                <text
                  x={segment.labelX}
                  y={segment.labelY}
                  fill="#e8a853"
                  fontSize="11"
                  fontWeight="500"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${segment.rotation}, ${segment.labelX}, ${segment.labelY})`}
                  style={{ pointerEvents: 'none' }}
                >
                  {segment.label.length > 8 ? segment.label.slice(0, 7) + '…' : segment.label}
                </text>
              )}
            </g>
          ))}

          {/* Center circle */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={INNER_RADIUS}
            fill="#0a0a0a"
            stroke="#2e2e2e"
            strokeWidth="2"
          />

          {/* Center decoration */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={INNER_RADIUS - 10}
            fill="none"
            stroke="#1f1f1f"
            strokeWidth="1"
          />

          {/* Center dot */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r="6"
            fill="#e8a853"
          />
        </motion.svg>
      </div>

      {/* Labels (outside wheel, static) */}
      <div className="mt-6 w-full max-w-md">
        <div className="flex flex-wrap justify-center gap-2">
          {weights.map((choice, index) => (
            <motion.div
              key={choice.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`
                px-3 py-1.5 rounded-lg text-sm flex items-center gap-2
                ${winner?.id === choice.id
                  ? 'bg-accent/20 text-accent border border-accent/30'
                  : 'bg-surface-800 text-cream-300 border border-surface-700'
                }
              `}
            >
              <span className="font-mono text-xs text-cream-400">
                {choice.percentage.toFixed(0)}%
              </span>
              <span className="truncate max-w-[120px]">{choice.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Winner announcement */}
      <AnimatePresence>
        {isFinished && winner && (
          <motion.div
            variants={celebrationVariants}
            initial="initial"
            animate="animate"
            exit="initial"
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-surface-900/95 backdrop-blur-sm border border-accent/30 rounded-2xl p-8 text-center glow-accent">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-4xl mb-3"
              >
                🎉
              </motion.div>
              <p className="text-sm text-cream-400 uppercase tracking-wider mb-2">
                Le sort a décidé
              </p>
              <p className="text-2xl font-semibold text-accent">
                {winner.label}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
