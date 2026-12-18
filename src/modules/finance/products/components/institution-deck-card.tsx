"use client"

import { motion, type MotionValue } from "framer-motion"
import type { PointerEvent as ReactPointerEvent } from "react"

import { InstitutionWalletCard } from "@/src/modules/finance/products/components/institution-wallet-card"
import { buildInstitutionCard } from "@/src/modules/finance/products/lib/institution-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import {
  walletCardMotion,
  walletSpringTransition,
  WALLET_DRAGGING_Z_INDEX,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-stack"
import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"

type InstitutionDeckCardProps = {
  item: InstitutionStackItem
  display: FinanceMoneyDisplay
  index: number
  frontIndex: number
  total: number
  trackWidth: number
  deployed: boolean
  bouncing: boolean
  prefersReducedMotion: boolean
  isTransitionPending: boolean
  isDragging: boolean
  dragOffset: MotionValue<number> | null
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPress?: () => void
  rowActions?: readonly RowContextAction[]
}

export function InstitutionDeckCard({
  item,
  display,
  index,
  frontIndex,
  total,
  trackWidth,
  deployed,
  bouncing,
  prefersReducedMotion,
  isTransitionPending,
  isDragging,
  dragOffset,
  onPointerDown,
  onPress,
  rowActions,
}: InstitutionDeckCardProps) {
  const cardMotion = walletCardMotion({
    deployed,
    index,
    frontIndex,
    total,
    trackWidth,
  })
  const isFront = index === frontIndex
  const card = (
    <InstitutionWalletCard
      card={buildInstitutionCard(item, display)}
      isFront={isFront}
      isPending={isFront && isTransitionPending}
      onPress={cardMotion.interactive ? onPress : undefined}
    />
  )

  return (
    <motion.div
      className="absolute top-0 left-4 w-[calc(100%-2rem)]"
      initial={false}
      animate={{
        x: cardMotion.x,
        y: cardMotion.y,
        rotate: cardMotion.rotate,
        scale: cardMotion.scale,
        opacity: cardMotion.opacity,
        zIndex:
          isFront && isDragging ? WALLET_DRAGGING_Z_INDEX : cardMotion.zIndex,
      }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : walletSpringTransition(bouncing)
      }
      style={{
        transformOrigin: "bottom center",
        pointerEvents: cardMotion.interactive ? "auto" : "none",
      }}
    >
      <motion.div
        data-institution-card-drag=""
        style={{ x: dragOffset ?? 0 }}
        onPointerDown={onPointerDown}
      >
        {rowActions ? (
          <RowContextMenu actions={rowActions} className="rounded-3xl">
            {card}
          </RowContextMenu>
        ) : (
          card
        )}
      </motion.div>
    </motion.div>
  )
}
