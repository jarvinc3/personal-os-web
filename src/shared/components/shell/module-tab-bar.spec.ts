import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"
import {
  CheckIcon,
  ClockIcon,
  ListIcon,
  PieChartIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react"

import {
  TabBarVisibilityProvider,
  useRegisterTabBarSelection,
  type TabBarSelectionMode,
} from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import type { ModuleNavItem } from "@/src/shared/types/module-nav.types"

type ModuleTabBarComponent =
  (typeof import("@/src/shared/components/shell/module-tab-bar"))["ModuleTabBar"]

const ITEMS: ModuleNavItem[] = [
  {
    label: "Movimientos",
    href: "/finance/transactions",
    icon: ListIcon,
  },
  {
    label: "Planificación",
    href: "/finance/planning",
    icon: PieChartIcon,
  },
]

let dom: Awaited<ReturnType<typeof installTestDom>>
let ModuleTabBar: ModuleTabBarComponent

before(async () => {
  dom = await installTestDom()
  // Las pruebas de estado no esperan animaciones: el movimiento reducido las
  // resuelve en el acto sin cambiar la estructura del tab bar.
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
  ;({ ModuleTabBar } =
    await import("@/src/shared/components/shell/module-tab-bar"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function Harness({ selection }: { selection: TabBarSelectionMode | null }) {
  useRegisterTabBarSelection(selection)
  return createElement(ModuleTabBar, {
    items: ITEMS,
    ariaLabel: "Secciones de Finanzas",
  })
}

async function renderBar(
  selection: TabBarSelectionMode | null = null
): Promise<void> {
  await dom.render(
    createElement(
      TabBarVisibilityProvider,
      null,
      createElement(
        TestNextRouter,
        { initialPath: "/finance/transactions" },
        createElement(Harness, { selection })
      )
    )
  )
}

function nav(): HTMLElement | null {
  return dom.container.querySelector<HTMLElement>(
    'nav[aria-label="Secciones de Finanzas"]'
  )
}

function buttonNamed(label: string): HTMLButtonElement | null {
  return dom.container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  )
}

function buttonIconClass(label: string): string {
  return buttonNamed(label)?.querySelector("svg")?.getAttribute("class") ?? ""
}

const selection: TabBarSelectionMode = {
  count: 2,
  actions: [
    {
      id: "confirm",
      label: "Confirmar",
      icon: CheckIcon,
      tone: "success",
      variant: "outline",
      onSelect: () => {},
    },
    {
      id: "unconfirm",
      label: "Pendiente",
      icon: ClockIcon,
      tone: "warning",
      variant: "outline",
      disabled: true,
      onSelect: () => {},
    },
    {
      id: "reverse",
      label: "Reversar",
      icon: RotateCcwIcon,
      tone: "info",
      variant: "outline",
      onSelect: () => {},
    },
    {
      id: "delete",
      label: "Eliminar",
      icon: Trash2Icon,
      tone: "danger",
      variant: "outline",
      onSelect: () => {},
    },
  ],
  onExit: () => {},
}

describe("ModuleTabBar en modo selección", () => {
  it("en modo normal muestra las pestañas solo en móvil", async () => {
    await renderBar(null)

    await dom.waitForScreen(() => {
      assert.ok(nav(), "no aparece el tab bar")
      assert.ok(dom.container.querySelector('a[aria-label="Movimientos"]'))
    })
    assert.match(nav()?.className ?? "", /md:hidden/)
    assert.equal(buttonNamed("Salir de la selección"), null)
  })

  it("cambia pestañas y atajos por las acciones, la cuenta y la X", async () => {
    const calls: string[] = []
    const withCalls: TabBarSelectionMode = {
      ...selection,
      actions: selection.actions.map((action) => ({
        ...action,
        onSelect: () => calls.push(action.id),
      })),
      onExit: () => calls.push("exit"),
    }

    await renderBar(withCalls)

    await dom.waitForScreen(() => {
      assert.equal(
        dom.container.querySelector('a[aria-label="Movimientos"]'),
        null
      )
      assert.ok(buttonNamed("Confirmar"))
      assert.ok(buttonNamed("Pendiente"))
      assert.ok(buttonNamed("Reversar"))
      assert.ok(buttonNamed("Eliminar"))
      assert.ok(buttonNamed("Salir de la selección"))
    })
    assert.doesNotMatch(nav()?.className ?? "", /md:hidden/)
    assert.match(dom.container.textContent ?? "", /2 seleccionados/)
    assert.equal(buttonNamed("Pendiente")?.disabled, true)
    assert.equal(buttonNamed("Confirmar")?.disabled, false)

    await act(async () => {
      buttonNamed("Confirmar")?.click()
    })
    await act(async () => {
      buttonNamed("Salir de la selección")?.click()
    })

    assert.deepEqual(calls, ["confirm", "exit"])
  })

  it("pinta la cuenta en dos líneas y aplica el tono de cada acción", async () => {
    await renderBar(selection)

    await dom.waitForScreen(() => {
      assert.ok(buttonNamed("Confirmar"))
    })
    const group = dom.container.querySelector<HTMLElement>(
      '[role="group"][aria-label="Acciones de la selección"]'
    )
    assert.match(group?.className ?? "", /flex-col/)
    assert.ok(group?.querySelector('svg[aria-hidden="true"]'))
    assert.match(buttonIconClass("Confirmar"), /text-success/)
    assert.match(buttonIconClass("Pendiente"), /text-warning/)
    assert.match(buttonIconClass("Reversar"), /text-info/)
    assert.match(buttonIconClass("Eliminar"), /text-destructive/)
  })

  it("deshabilita la X mientras hay una acción en curso", async () => {
    let exits = 0
    await renderBar({
      ...selection,
      count: 1,
      exitDisabled: true,
      onExit: () => {
        exits += 1
      },
    })

    await dom.waitForScreen(() => {
      assert.ok(buttonNamed("Salir de la selección"))
      assert.match(dom.container.textContent ?? "", /1 seleccionado/)
    })
    const exit = buttonNamed("Salir de la selección")
    assert.equal(exit?.disabled, true)
    await act(async () => {
      exit?.click()
    })
    assert.equal(exits, 0)
  })
})
