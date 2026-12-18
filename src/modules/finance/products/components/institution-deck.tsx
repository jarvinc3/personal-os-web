"use client"

import { useReducedMotion } from "framer-motion"

import { InstitutionDeckCard } from "@/src/modules/finance/products/components/institution-deck-card"
import {
  INSTITUTION_CARD_HEIGHT_CLASS,
  INSTITUTION_CARD_HEIGHT_PX,
} from "@/src/modules/finance/products/components/institution-wallet-card"
import { useInstitutionDeck } from "@/src/modules/finance/products/hooks/use-institution-deck"
import { stackItemKey } from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-front-persistence"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import {
  WALLET_DECK_GUTTER_PX,
  WALLET_VISIBLE_COUNT,
  walletFrontIndex,
  walletPositionLabel,
  walletStackHeightPx,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-stack"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"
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
  /** Acciones de la card para su menú contextual; ausente, no abre menú. */
  rowActionsForItem?: (
    item: InstitutionStackItem
  ) => readonly RowContextAction[]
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
  rowActionsForItem,
}: InstitutionDeckProps) {
  const prefersReducedMotion = useReducedMotion()
  const frontIndex = walletFrontIndex(cycleOffset, items.length)
  const position = walletPositionLabel(cycleOffset, items.length)
  const showCycleChrome = items.length > 1
  const {
    trackWidth,
    isDragging,
    isPending: isTransitionPending,
    dragOffset,
    dragTargetKey,
    measureDeck,
    openItem,
    onKeyDown,
    startDrag,
    resetClickSuppression,
    suppressClick,
  } = useInstitutionDeck({
    items,
    frontIndex,
    showCycleChrome,
    bouncing,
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
        "relative touch-pan-y overflow-hidden transition-[height] duration-300 ease-out motion-reduce:transition-none",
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
      onKeyDownCapture={resetClickSuppression}
      onPointerDownCapture={resetClickSuppression}
      onClickCapture={suppressClick}
      onDragStart={(event) => event.preventDefault()}
    >
      {trackWidth > 0
        ? items.map((item, index) => {
            const itemKey = stackItemKey(item)
            return (
              <InstitutionDeckCard
                key={itemKey}
                item={item}
                display={display}
                index={index}
                frontIndex={frontIndex}
                total={items.length}
                trackWidth={trackWidth}
                deployed={deployed}
                bouncing={bouncing}
                prefersReducedMotion={prefersReducedMotion === true}
                isTransitionPending={isTransitionPending}
                isDragging={isDragging}
                dragOffset={
                  deployed || itemKey === dragTargetKey ? dragOffset : null
                }
                onPointerDown={
                  index === frontIndex && !isTransitionPending
                    ? (event) => startDrag(event, itemKey)
                    : undefined
                }
                onPress={
                  index === frontIndex ? () => openItem(item) : undefined
                }
                rowActions={rowActionsForItem?.(item)}
              />
            )
          })
        : null}
    </div>
  )
}
