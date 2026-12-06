"use client"

import { useSidebar } from "@/src/shared/components/ui/sidebar"

/** Cierra el menú lateral en móvil después de navegar. */
export function useCloseSidebarOnNavigate(): () => void {
  const { isMobile, setOpenMobile } = useSidebar()

  return () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }
}
