"use client"

import { useCallback, useState } from "react"

type TabBarMenu = {
  menuOpenPath: string | null
  toggle: () => void
  close: () => void
}

/** Menú de atajos del tab bar; el estado se compara con la ruta actual. */
export function useTabBarMenu(pathname: string): TabBarMenu {
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null)
  const close = useCallback(() => setMenuOpenPath(null), [])
  const toggle = useCallback(() => {
    setMenuOpenPath((current) => (current === pathname ? null : pathname))
  }, [pathname])

  return { menuOpenPath, toggle, close }
}
