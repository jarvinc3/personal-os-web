"use client"

import { useEffect, useState } from "react"

/** Wall clock that ticks once the retry is scheduled; null until it is. */
export function useRetryClock(retryAt: number | undefined) {
  const [clock, setClock] = useState<{
    retryAt: number | undefined
    now: number | null
  }>({ retryAt: undefined, now: null })

  useEffect(() => {
    if (retryAt === undefined) {
      return
    }

    const update = () => setClock({ retryAt, now: Date.now() })
    const initialTimer = window.setTimeout(update, 0)
    const interval = window.setInterval(update, 1_000)
    return () => {
      window.clearTimeout(initialTimer)
      window.clearInterval(interval)
    }
  }, [retryAt])

  if (retryAt === undefined) {
    return null
  }
  if (clock.retryAt !== retryAt) {
    return null
  }

  return clock.now
}
