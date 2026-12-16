"use client"

import { motion } from "framer-motion"
import { useRef } from "react"

import type { InstitutionWalletDetail } from "@/src/modules/finance/products/components/institution-compact-card"
import { InstitutionCompactCard } from "@/src/modules/finance/products/components/institution-compact-card"
import { InstitutionWalletCardFace } from "@/src/modules/finance/products/components/institution-wallet-card-face"
import type { InstitutionCardModel } from "@/src/modules/finance/products/lib/institution-card"
import {
  classifyWalletGesture,
  isWalletDragOnly,
  walletGestureDelta,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-gesture"
import { PendingSurface } from "@/src/shared/components/shell/navigation-pending"
import { cn } from "@/src/shared/lib/utils"

/** Alto de la tarjeta completa; el carrusel lo iguala para no dejar hueco (#470). */
export const INSTITUTION_CARD_HEIGHT_CLASS = "h-60"
/** El mismo alto en píxeles, para calcular el de la pila. */
export const INSTITUTION_CARD_HEIGHT_PX = 240

type InstitutionWalletCardProps = {
  card: InstitutionCardModel
  isFront?: boolean
  isPending?: boolean
  onDragActiveChange?: (dragging: boolean) => void
  onCycle?: (delta: number) => void
  onPress?: () => void
  href?: string
  /** Ring and check mark while the card is picked in a selector. */
  selected?: boolean
  disabled?: boolean
  /** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
  variant?: "full" | "compact"
  /** What the compact card shows under the name. Ignored by `full`. */
  detail?: InstitutionWalletDetail
  /** Dato corto bajo el nombre en la compacta, como tipo y país de un catálogo. */
  meta?: string
}

export function InstitutionWalletCard({
  card,
  isFront = true,
  isPending = false,
  onDragActiveChange,
  onCycle,
  onPress,
  href,
  selected = false,
  disabled = false,
  variant = "full",
  detail = "balance",
  meta,
}: InstitutionWalletCardProps) {
  const dropClickRef = useRef(false)
  const canDrag = variant === "full" && isFront && !isPending

  function onDragEnd(offsetX: number) {
    const gesture = classifyWalletGesture(offsetX)
    // The browser fires a click when the pointer lifts after a drag; dropping
    // it here is what keeps the tap after the swipe working on the first try.
    dropClickRef.current = isWalletDragOnly(offsetX)
    onDragActiveChange?.(false)
    const delta = walletGestureDelta(gesture)
    if (delta !== 0) {
      onCycle?.(delta)
    }
  }

  function onClick() {
    if (isPending) {
      return
    }
    if (dropClickRef.current) {
      dropClickRef.current = false
      return
    }
    onPress?.()
  }

  if (variant === "compact") {
    return (
      <InstitutionCompactCard
        card={card}
        href={href}
        selected={selected}
        disabled={disabled}
        isPending={isPending}
        detail={detail}
        meta={meta}
        onClick={onClick}
      />
    )
  }

  return (
    <motion.button
      type="button"
      drag={canDrag ? "x" : false}
      dragConstraints={{ left: -180, right: 180 }}
      // The page scroll stays vertical: a diagonal drag does not become a swipe.
      dragDirectionLock
      dragElastic={0.4}
      dragSnapToOrigin
      disabled={isPending}
      aria-busy={isPending || undefined}
      aria-label={`Abrir ${card.name}`}
      onPointerDown={() => {
        // A new gesture starts clean: a click still owed from the previous drag
        // is already dispatched, so the tap that follows opens the card.
        dropClickRef.current = false
      }}
      onDragStart={() => onDragActiveChange?.(true)}
      onDragEnd={(_event, panInfo) => onDragEnd(panInfo.offset.x)}
      whileTap={isPending ? undefined : { scale: 0.985 }}
      onClick={onClick}
      className={cn(
        "relative flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl p-6 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        INSTITUTION_CARD_HEIGHT_CLASS,
        isPending && "pointer-events-none"
      )}
      style={{ backgroundColor: card.color }}
    >
      <InstitutionWalletCardFace card={card} isFront={isFront} />

      {isPending ? (
        <PendingSurface
          className="rounded-3xl bg-black/45"
          spinnerClassName="size-8 text-white"
        />
      ) : null}
    </motion.button>
  )
}
