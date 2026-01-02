/**
 * Génère l'URL de partage pour une room
 */
export function getRoomShareUrl(code: string): string {
  return `${window.location.origin}/room/${code}`
}
