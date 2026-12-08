const SEARCH_PRESENCE_EASE = [0.22, 1, 0.36, 1] as const

export function searchPresence(reduceMotion: boolean) {
  return { duration: reduceMotion ? 0 : 0.2, ease: SEARCH_PRESENCE_EASE }
}
