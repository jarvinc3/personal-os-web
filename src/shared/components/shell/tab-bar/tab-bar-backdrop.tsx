"use client"

import { AnimatePresence, motion } from "framer-motion"

type TabBarBackdropProps = {
  open: boolean
  reduceMotion: boolean
  onClose: () => void
}

export function TabBarBackdrop({
  open,
  reduceMotion,
  onClose,
}: TabBarBackdropProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.button
          key="tab-bar-backdrop"
          type="button"
          aria-label="Cerrar menú"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-40 bg-background/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      ) : null}
    </AnimatePresence>
  )
}
