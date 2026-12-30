"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { useSyncExternalStore } from "react"
import { TAB_SWIPE_ATTRIBUTE } from "@/src/shared/lib/interaction/tab-swipe"
import { cn } from "@/src/shared/lib/utils"

function subscribeToNothing() {
  return () => {}
}

/**
 * El servidor no puede medir el tab activo, así que el primer render deja el
 * indicador en la esquina. La transición espera a la hidratación para moverlo.
 */
function useHasHydrated() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
}

function Tabs({
  className,
  orientation = "horizontal",
  onPointerDown,
  onPointerUp,
  ...props
}: TabsPrimitive.Root.Props) {
  // Solo hay swipe de pestañas cuando useTabsBehavior conectó sus manejadores de puntero.
  const hasTabSwipe =
    orientation === "horizontal" &&
    typeof onPointerDown === "function" &&
    typeof onPointerUp === "function"
  const tabSwipeAttribute = hasTabSwipe
    ? { [TAB_SWIPE_ATTRIBUTE]: "" }
    : undefined
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      {...tabSwipeAttribute}
      orientation={orientation}
      data-sidebar-swipe-ignore=""
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      className={cn(
        "group/tabs relative flex min-h-0 flex-1 touch-pan-y gap-2 overflow-x-hidden data-horizontal:grid! data-horizontal:grid-cols-1 data-horizontal:grid-rows-[auto_minmax(0,1fr)]",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-full text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col group-data-vertical/tabs:p-1 data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted p-[4px]",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const ready = useHasHydrated()

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {variant === "default" ? (
        <TabsPrimitive.Indicator
          data-slot="tabs-indicator"
          renderBeforeHydration
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-[inherit] bg-background dark:border dark:border-input dark:bg-input/30",
            ready
              ? "transition-[translate,width,height] duration-300 ease-out motion-reduce:transition-none"
              : "transition-none"
          )}
        />
      ) : null}
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-10 inline-flex h-[calc(100%-1px)] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-transparent! px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-colors group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start group-data-vertical/tabs:px-3 group-data-vertical/tabs:py-0.5 hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:text-foreground dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:-bottom-1.25 group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "relative z-10 flex min-h-0 flex-1 flex-col text-sm outline-none group-data-horizontal/tabs:col-start-1 group-data-horizontal/tabs:row-start-2",
        "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
        "data-ending-style:pointer-events-none data-ending-style:z-0 data-ending-style:opacity-0 data-starting-style:opacity-0",
        "data-[activation-direction=left]:data-starting-style:-translate-x-4 data-[activation-direction=right]:data-starting-style:translate-x-4",
        "data-[activation-direction=left]:data-ending-style:translate-x-4 data-[activation-direction=right]:data-ending-style:-translate-x-4",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
