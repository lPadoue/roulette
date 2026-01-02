import { ROOM_CODE_CHARS, ROOM_CODE_LENGTH } from '@/lib/constants'

export function generateRoomCode(): string {
  return Array.from(
    { length: ROOM_CODE_LENGTH },
    () => ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)]
  ).join('')
}

export function formatRoomCode(code: string): string {
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (clean.length <= 3) return clean
  return `${clean.slice(0, 3)}-${clean.slice(3, 6)}`
}

export function isValidRoomCode(code: string): boolean {
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (clean.length !== ROOM_CODE_LENGTH) return false
  return [...clean].every(char => ROOM_CODE_CHARS.includes(char))
}
