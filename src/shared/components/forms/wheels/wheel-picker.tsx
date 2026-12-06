import "@ncdai/react-wheel-picker/style.css"

import * as WheelPickerPrimitive from "@ncdai/react-wheel-picker"
import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/src/shared/lib/utils"

type WheelPickerValue = WheelPickerPrimitive.WheelPickerValue

type WheelPickerOption<T extends WheelPickerValue = string> =
  WheelPickerPrimitive.WheelPickerOption<T>

type WheelPickerClassNames = WheelPickerPrimitive.WheelPickerClassNames

export function WheelColumn({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div
      className="flex min-w-0 flex-1 items-center"
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  )
}

export function WheelPickerWrapper({
  className,
  children,
  ...props
}: ComponentProps<typeof WheelPickerPrimitive.WheelPickerWrapper>) {
  // @ncdai/WheelPickerWrapper only forwards className + children (no spread). Vaul reads
  // data-vaul-no-drag on an ancestor via closest(), so we wrap explicitly.
  return (
    <div data-vaul-no-drag="" data-sidebar-swipe-ignore="">
      <WheelPickerPrimitive.WheelPickerWrapper
        className={cn(
          // Altura de cada columna (hijos directos con data-rwp del paquete)
          "*:data-rwp:h-28.75!",
          "*:data-rwp:first:*:data-rwp-highlight-wrapper:rounded-s-md",
          "*:data-rwp:last:*:data-rwp-highlight-wrapper:rounded-e-md",
          className
        )}
        {...props}
      >
        {children}
      </WheelPickerPrimitive.WheelPickerWrapper>
    </div>
  )
}

export function WheelPicker<T extends WheelPickerValue = string>({
  classNames,
  ...props
}: WheelPickerPrimitive.WheelPickerProps<T>) {
  return (
    <WheelPickerPrimitive.WheelPicker
      classNames={{
        optionItem: cn(
          "text-muted-foreground data-disabled:opacity-40",
          classNames?.optionItem
        ),
        highlightWrapper: cn(
          "bg-input/50 font-medium text-foreground",
          "data-rwp-focused:ring-2 data-rwp-focused:ring-ring data-rwp-focused:ring-inset",
          classNames?.highlightWrapper
        ),
        highlightItem: cn(
          "data-disabled:opacity-40",
          classNames?.highlightItem
        ),
      }}
      {...props}
    />
  )
}

export type { WheelPickerClassNames, WheelPickerOption }
