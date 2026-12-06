"use client"

import { useLayoutEffect, type RefObject } from "react"

type TabBarDockInput = {
  chatOpen: boolean
  navRef: RefObject<HTMLElement | null>
  composerSlotRef: RefObject<HTMLDivElement | null>
  registerComposerSlot: (element: HTMLElement | null) => void
  setDockHeight: (height: number) => void
}

/**
 * Con el chat abierto, el composer ocupa el tab bar: se mide el alto y el panel
 * del chat se aparta para no taparlo.
 */
export function useTabBarDock({
  chatOpen,
  navRef,
  composerSlotRef,
  registerComposerSlot,
  setDockHeight,
}: TabBarDockInput): void {
  useLayoutEffect(() => {
    if (!chatOpen) {
      return
    }
    const nav = navRef.current
    const slot = composerSlotRef.current
    if (!nav || !slot) {
      return
    }
    registerComposerSlot(slot)
    const measure = () => setDockHeight(nav.getBoundingClientRect().height)
    measure()
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    observer?.observe(nav)
    return () => {
      observer?.disconnect()
      registerComposerSlot(null)
      setDockHeight(0)
    }
  }, [chatOpen, composerSlotRef, navRef, registerComposerSlot, setDockHeight])
}
