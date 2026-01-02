export const VOTE_WEIGHTS = {
  plus_plus: 3,
  plus: 1,
  minus: -2,
} as const

export const VOTE_LABELS = {
  plus_plus: '++',
  plus: '+',
  minus: '−',
} as const

export const VOTE_COLORS = {
  plus_plus: 'text-emerald-400',
  plus: 'text-sky-400',
  minus: 'text-rose-400',
} as const

export const BASE_WEIGHT = 10
export const MIN_WEIGHT = 1
export const MIN_CHOICES_FOR_VOTING = 2
export const ROOM_CODE_LENGTH = 6
export const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
