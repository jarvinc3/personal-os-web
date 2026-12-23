"use client"

import type { LucideIcon } from "lucide-react"
import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

export type TabBarSelectionTone = "success" | "warning" | "info" | "danger"

export type TabBarSelectionVariant = "outline" | "secondary"

/** Una acción que la vista expone en el tab bar mientras está en selección. */
export type TabBarSelectionAction = {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly disabled?: boolean
  readonly tone?: TabBarSelectionTone
  readonly variant?: TabBarSelectionVariant
  readonly iconClassName?: string
  readonly onSelect: () => void
}

/**
 * Modo selección de la vista. La pantalla lo registra mientras hay elementos
 * elegidos: el header reemplaza su título por la cuenta con su icono y el tab
 * bar cambia sus pestañas y atajos por estas acciones y una X.
 */
export type TabBarSelectionMode = {
  readonly count: number
  /** Dato extra bajo la cuenta en el header, como el pendiente de Cobros. */
  readonly detail?: string
  readonly actions: readonly TabBarSelectionAction[]
  readonly onExit: () => void
  readonly exitDisabled?: boolean
}

type Listener = () => void

type TabBarSelectionStore = {
  get: () => TabBarSelectionMode | null
  set: (mode: TabBarSelectionMode | null) => void
  subscribe: (listener: Listener) => () => void
}

type TabBarVisibilityValue = {
  visible: boolean
  setVisible: (visible: boolean) => void
  selectionStore: TabBarSelectionStore
}

const TabBarVisibilityContext = createContext<TabBarVisibilityValue | null>(
  null
)

const MISSING_PROVIDER = "TabBarVisibilityProvider is missing"

function sameAction(
  current: TabBarSelectionAction,
  next: TabBarSelectionAction
): boolean {
  return (
    current.id === next.id &&
    current.label === next.label &&
    current.icon === next.icon &&
    current.disabled === next.disabled &&
    current.tone === next.tone &&
    current.variant === next.variant &&
    current.iconClassName === next.iconClassName &&
    current.onSelect === next.onSelect
  )
}

function sameSelectionMode(
  current: TabBarSelectionMode | null,
  next: TabBarSelectionMode | null
): boolean {
  if (current === next) {
    return true
  }
  if (!current || !next) {
    return false
  }
  if (
    current.count !== next.count ||
    current.detail !== next.detail ||
    current.onExit !== next.onExit ||
    current.exitDisabled !== next.exitDisabled ||
    current.actions.length !== next.actions.length
  ) {
    return false
  }
  return current.actions.every((action, index) => {
    const other = next.actions[index]
    return other !== undefined && sameAction(action, other)
  })
}

function createSelectionStore(): TabBarSelectionStore {
  let snapshot: TabBarSelectionMode | null = null
  const listeners = new Set<Listener>()

  return {
    get: () => snapshot,
    set: (mode) => {
      if (sameSelectionMode(snapshot, mode)) {
        return
      }
      snapshot = mode
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

function getServerSelection(): null {
  return null
}

function useTabBarContext(): TabBarVisibilityValue {
  const context = useContext(TabBarVisibilityContext)
  if (!context) {
    throw new Error(MISSING_PROVIDER)
  }
  return context
}

/** El overlay necesita saber si la vista actual tiene tab bar para su animación. */
export function TabBarVisibilityProvider({
  children,
}: {
  children: ReactNode
}) {
  const [visible, setVisible] = useState(false)
  const [selectionStore] = useState(createSelectionStore)
  const value = useMemo(
    () => ({ visible, setVisible, selectionStore }),
    [visible, selectionStore]
  )

  return (
    <TabBarVisibilityContext.Provider value={value}>
      {children}
    </TabBarVisibilityContext.Provider>
  )
}

export function useTabBarVisible(): boolean {
  return useTabBarContext().visible
}

export function useRegisterTabBarVisible(visible: boolean): void {
  const { setVisible } = useTabBarContext()

  useLayoutEffect(() => {
    setVisible(visible)
    return () => setVisible(false)
  }, [setVisible, visible])
}

/**
 * Registra el modo selección que pinta `ModuleTabBar` mientras la pantalla lo
 * pida. Se actualiza después de cada render y se limpia al salir de la vista.
 */
export function useRegisterTabBarSelection(
  mode: TabBarSelectionMode | null
): void {
  const { selectionStore } = useTabBarContext()

  useLayoutEffect(() => {
    selectionStore.set(mode)
  })

  useLayoutEffect(
    () => () => {
      selectionStore.set(null)
    },
    [selectionStore]
  )
}

/** El modo selección activo, o `null` cuando el tab bar está en su modo normal. */
export function useTabBarSelection(): TabBarSelectionMode | null {
  const { selectionStore } = useTabBarContext()
  return useSyncExternalStore(
    selectionStore.subscribe,
    selectionStore.get,
    getServerSelection
  )
}
