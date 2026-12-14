"use client"

import { motion, useReducedMotion } from "framer-motion"

import {
  INSTITUTION_CARD_HEIGHT_CLASS,
  INSTITUTION_CARD_HEIGHT_PX,
  InstitutionWalletCard,
} from "@/src/modules/finance/products/components/institution-wallet-card"
import { useInstitutionDeck } from "@/src/modules/finance/products/hooks/use-institution-deck"
import { buildInstitutionCard } from "@/src/modules/finance/products/lib/institution-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import { stackItemKey } from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-front-persistence"
import {
  WALLET_DECK_GUTTER_PX,
  WALLET_DRAGGING_Z_INDEX,
  WALLET_VISIBLE_COUNT,
  walletCardMotion,
  walletFrontIndex,
  walletPositionLabel,
  walletStackHeightPx,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-stack"
import { cn } from "@/src/shared/lib/utils"

type InstitutionDeckProps = {
  items: InstitutionStackItem[]
  display: FinanceMoneyDisplay
  cycleOffset: number
  /** Deployed row of cards; `false` keeps the stack. */
  deployed: boolean
  /** Extra spring travel right after a step crosses an end of the ring. */
  bouncing: boolean
  onCycle: (delta: number) => void
  onSelect: (item: InstitutionStackItem) => void
}

/**
 * The cards live here and only change position: stacking and deploying are two
 * layouts of the same elements, so nothing unmounts and the front card stays
 * where it is.
 */
export function InstitutionDeck({
  items,
  display,
  cycleOffset,
  deployed,
  bouncing,
  onCycle,
  onSelect,
}: InstitutionDeckProps) {
  const prefersReducedMotion = useReducedMotion()
  const frontIndex = walletFrontIndex(cycleOffset, items.length)
  const position = walletPositionLabel(cycleOffset, items.length)
  const showCycleChrome = items.length > 1
  const {
    trackWidth,
    isDragging,
    isPending: isTransitionPending,
    measureDeck,
    setDragging,
    openItem,
    onKeyDown,
  } = useInstitutionDeck({
    items,
    frontIndex,
    showCycleChrome,
    onCycle,
    onSelect,
  })
  const stackedHeight = walletStackHeightPx({
    cardHeightPx: INSTITUTION_CARD_HEIGHT_PX,
    cardWidthPx: Math.max(trackWidth - WALLET_DECK_GUTTER_PX * 2, 0),
    visibleCount: Math.min(items.length, WALLET_VISIBLE_COUNT),
  })

  return (
    <div
      ref={measureDeck}
      className={cn(
        "relative overflow-hidden transition-[height] duration-300 ease-out motion-reduce:transition-none",
        deployed ? INSTITUTION_CARD_HEIGHT_CLASS : undefined
      )}
      style={deployed ? undefined : { height: stackedHeight }}
      data-sidebar-swipe-ignore=""
      tabIndex={showCycleChrome ? 0 : undefined}
      role={showCycleChrome ? "group" : undefined}
      aria-label={
        showCycleChrome
          ? `Cartera de instituciones, ${position.current} de ${position.total}`
          : undefined
      }
      onKeyDown={onKeyDown}
    >
      {trackWidth > 0
        ? items.map((item, index) => {
            const cardMotion = walletCardMotion({
              deployed,
              index,
              frontIndex,
              total: items.length,
              trackWidth,
            })
            const isFront = index === frontIndex
            return (
              <motion.div
                key={stackItemKey(item)}
                className="absolute top-0 left-4 w-[calc(100%-2rem)]"
                initial={false}
                animate={{
                  x: cardMotion.x,
                  y: cardMotion.y,
                  rotate: cardMotion.rotate,
                  scale: cardMotion.scale,
                  opacity: cardMotion.opacity,
                  zIndex:
                    isFront && isDragging
                      ? WALLET_DRAGGING_Z_INDEX
                      : cardMotion.zIndex,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 320,
                        damping: bouncing ? 17 : 30,
                      }
                }
                style={{
                  transformOrigin: "bottom center",
                  pointerEvents: cardMotion.interactive ? "auto" : "none",
                }}
              >
                <InstitutionWalletCard
                  card={buildInstitutionCard(item, display)}
                  isFront={isFront}
                  isPending={isFront && isTransitionPending}
                  onDragActiveChange={isFront ? setDragging : undefined}
                  onCycle={isFront ? onCycle : undefined}
                  onPress={
                    cardMotion.interactive ? () => openItem(item) : undefined
                  }
                />
              </motion.div>
            )
          })
        : null}
    </div>
  )
}
