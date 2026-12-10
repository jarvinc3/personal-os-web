"use client"

import { useEffect, useRef, useState } from "react"

import { clamp } from "./geometry"

const easeOutCubic = (time: number) => 1 - Math.pow(1 - time, 3)

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false
  }
  return Boolean(
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  )
}

/** Entry progress from 0 to 1; replays when `replayKey` changes. */
export function useProgress(
  duration = 900,
  delay = 0,
  replayKey: unknown = 0
): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(() => setProgress(1))
      return () => cancelAnimationFrame(frame)
    }
    let frame = 0
    const start = performance.now() + delay
    const step = (now: number) => {
      const time = clamp((now - start) / duration)
      setProgress(easeOutCubic(time))
      if (time < 1) {
        frame = requestAnimationFrame(step)
      }
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [duration, delay, replayKey])

  return progress
}

/** Interpolates an array of values when the data changes. */
export function useTweened(
  target: readonly number[],
  duration = 700
): number[] {
  const [current, setCurrent] = useState<number[]>([...target])
  const from = useRef<number[]>([...target])
  const key = target.join(",")

  useEffect(() => {
    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(() => {
        from.current = [...target]
        setCurrent([...target])
      })
      return () => cancelAnimationFrame(frame)
    }
    const initial = from.current
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const time = easeOutCubic(clamp((now - start) / duration))
      const next = target.map((value, index) => {
        const startValue = initial[index] ?? value
        return startValue + (value - startValue) * time
      })
      from.current = next
      setCurrent(next)
      if (time < 1) {
        frame = requestAnimationFrame(step)
      }
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
    // `key` already describes every value the effect depends on.
  }, [key, duration]) // eslint-disable-line react-hooks/exhaustive-deps

  return current
}

export function useTweenValue(target: number, duration = 700): number {
  return useTweened([target], duration)[0] ?? target
}

/** Milliseconds elapsed since mount, capped at `total`. */
export function useElapsed(replayKey: unknown, total: number): number {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(() => setElapsed(total))
      return () => cancelAnimationFrame(frame)
    }
    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const time = now - start
      setElapsed(Math.min(time, total))
      if (time < total) {
        frame = requestAnimationFrame(step)
      }
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [replayKey, total])

  return elapsed
}

/** Clock for continuous ambient animation, such as the liquid wave. */
export function useClock(): number {
  const [time, setTime] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      return
    }
    let frame = 0
    const step = (now: number) => {
      setTime(now)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  return time
}
