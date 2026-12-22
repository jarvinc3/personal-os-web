import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { CategoryMultiTrigger as CategoryMultiTriggerComponent } from "@/src/modules/finance/shared/components/pickers/category-multi-trigger"
import type { CategoryPickerSheet as CategoryPickerSheetComponent } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const CATEGORIES: FinanceCategory[] = [
  {
    id: "category-food",
    name: "Comida",
    icon: "utensils",
    color: "#22C55E",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
  {
    id: "category-home",
    name: "Casa",
    icon: "house",
    color: null,
    parentId: null,
    isSystem: true,
    type: "EXPENSE",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
]

let dom: Awaited<ReturnType<typeof installTestDom>>
let CategoryMultiTrigger: typeof CategoryMultiTriggerComponent
let CategoryPickerSheet: typeof CategoryPickerSheetComponent

before(async () => {
  dom = await installTestDom()
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  ;({ CategoryMultiTrigger } =
    await import("@/src/modules/finance/shared/components/pickers/category-multi-trigger"))
  ;({ CategoryPickerSheet } =
    await import("@/src/modules/finance/shared/components/pickers/category-picker-sheet"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

async function mountTrigger(onRemove: (categoryId: string) => void) {
  await dom.render(
    createElement(CategoryMultiTrigger, {
      categories: CATEGORIES,
      onClick: () => {},
      onRemove,
    })
  )
}

function removeButton(categoryName: string): HTMLButtonElement {
  const button = dom.container.querySelector<HTMLButtonElement>(
    `[aria-label="Quitar ${categoryName}"]`
  )

  assert.ok(button, `no encontré el botón de quitar ${categoryName}`)
  return button
}

describe("CategoryMultiTrigger", () => {
  it("quita una categoría con el Button de shadcn y conserva su nombre", async () => {
    const removed: string[] = []
    await mountTrigger((categoryId) => removed.push(categoryId))

    const button = removeButton("Comida")

    assert.equal(button.dataset.slot, "button")
    assert.equal(dom.container.querySelector("button button"), null)

    await act(async () => {
      button.click()
    })

    assert.deepEqual(removed, ["category-food"])
  })
})

const PICKER_CATEGORIES: FinanceCategory[] = [
  {
    id: "category-food",
    name: "Comida",
    icon: "utensils",
    color: "#22C55E",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
  {
    id: "category-restaurants",
    name: "Restaurantes",
    icon: "pizza",
    color: "#F97316",
    parentId: "category-food",
    isSystem: false,
    type: "EXPENSE",
    createdAt: "2026-12-02T12:00:00.000Z",
  },
  {
    id: "category-transport",
    name: "Transporte",
    icon: "car",
    color: null,
    parentId: null,
    isSystem: true,
    type: "EXPENSE",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
]

const INCOME_CATEGORY: FinanceCategory = {
  id: "category-salary",
  name: "Salario",
  icon: "wallet",
  color: null,
  parentId: null,
  isSystem: false,
  type: "INCOME",
  createdAt: "2026-12-03T12:00:00.000Z",
}

function pickerButton(text: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => (button.textContent ?? "").includes(text))
}

function pickerButtonByLabel(label: string): HTMLButtonElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.getAttribute("aria-label") === label)
}

async function renderPickerSheet(input: {
  open?: boolean
  onSelect?: (categoryId: string) => void
  onOpenChange?: (open: boolean) => void
  multiple?: boolean
  value?: string | string[]
  onChange?: (ids: string[]) => void
  title?: string
  description?: string
  noneLabel?: string
  categoryType?: "EXPENSE" | "INCOME" | null
  initialCategoryType?: "EXPENSE" | "INCOME"
  categories?: FinanceCategory[]
  onCreate?: (name: string) => void
}): Promise<void> {
  const common = {
    open: input.open ?? true,
    onOpenChange: input.onOpenChange ?? (() => {}),
    categories: input.categories ?? PICKER_CATEGORIES,
    ...(input.categoryType === null
      ? {}
      : { categoryType: input.categoryType ?? ("EXPENSE" as const) }),
    ...(input.initialCategoryType
      ? { initialCategoryType: input.initialCategoryType }
      : {}),
    ...(input.onCreate ? { onCreate: input.onCreate } : {}),
    ...(input.noneLabel ? { noneLabel: input.noneLabel } : {}),
    title: input.title,
    description: input.description,
  }
  const props = input.multiple
    ? {
        ...common,
        multiple: true as const,
        value: (input.value as string[] | undefined) ?? [],
        onChange: input.onChange ?? (() => {}),
      }
    : {
        ...common,
        value: (input.value as string | undefined) ?? undefined,
        onSelect: input.onSelect ?? (() => {}),
      }
  await dom.render(createElement(CategoryPickerSheet, props))
}

function writeCategorySearch(value: string): void {
  const input = document.querySelector<HTMLInputElement>(
    'input[aria-label="Buscar categoría"]'
  )
  assert.ok(input, "falta el buscador de categoría")
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set
  assert.ok(setter, "falta el setter de valor del input")
  setter.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}

describe("CategoryPickerSheet", () => {
  it("muestra el encabezado por defecto y respeta título y descripción", async () => {
    await renderPickerSheet({})
    assert.match(document.body.textContent ?? "", /Elegir categoría/)

    await renderPickerSheet({
      title: "Paso 1 de 3 · Categoría",
      description: "Elige la categoría del movimiento.",
    })
    assert.match(document.body.textContent ?? "", /Paso 1 de 3 · Categoría/)
    assert.match(
      document.body.textContent ?? "",
      /Elige la categoría del movimiento\./
    )
  })

  it("expande y colapsa un padre sin seleccionarlo ni cerrar el drawer", async () => {
    const selected: string[] = []
    let closed = 0
    await renderPickerSheet({
      onSelect: (categoryId) => selected.push(categoryId),
      onOpenChange: (open) => {
        if (!open) {
          closed += 1
        }
      },
    })

    const trigger = pickerButtonByLabel("Expandir Comida")
    assert.ok(trigger, "falta el botón para expandir Comida")
    assert.equal(trigger.getAttribute("aria-expanded"), "false")
    assert.equal(pickerButton("Restaurantes"), undefined)

    await act(async () => {
      trigger.click()
    })

    assert.equal(trigger.getAttribute("aria-expanded"), "true")
    assert.ok(pickerButton("Restaurantes"), "las hijas no aparecieron")
    assert.deepEqual(selected, [])
    assert.equal(closed, 0)

    await act(async () => {
      trigger.click()
    })

    assert.equal(trigger.getAttribute("aria-expanded"), "false")
    assert.equal(pickerButton("Restaurantes"), undefined)
    assert.deepEqual(selected, [])
    assert.equal(closed, 0)
  })

  it("selecciona una hija y cierra el picker", async () => {
    const selected: string[] = []
    const openChanges: boolean[] = []
    await renderPickerSheet({
      onSelect: (categoryId) => selected.push(categoryId),
      onOpenChange: (open) => openChanges.push(open),
    })

    const trigger = pickerButtonByLabel("Expandir Comida")
    assert.ok(trigger)
    await act(async () => {
      trigger.click()
    })
    const child = pickerButton("Restaurantes")
    assert.ok(child, "falta la hija Restaurantes")
    await act(async () => {
      child.click()
    })

    assert.deepEqual(selected, ["category-restaurants"])
    assert.deepEqual(openChanges, [false])
  })

  it("seleccionar la card del padre sigue eligiendo al padre", async () => {
    const selected: string[] = []
    const openChanges: boolean[] = []
    await renderPickerSheet({
      onSelect: (categoryId) => selected.push(categoryId),
      onOpenChange: (open) => openChanges.push(open),
    })

    const parent = pickerButton("Comida")
    assert.ok(parent, "falta la card de Comida")
    await act(async () => {
      parent.click()
    })

    assert.deepEqual(selected, ["category-food"])
    assert.deepEqual(openChanges, [false])
  })

  it("reinicia la expansión al cerrar y volver a abrir el picker", async () => {
    await renderPickerSheet({})
    const trigger = pickerButtonByLabel("Expandir Comida")
    assert.ok(trigger)
    await act(async () => {
      trigger.click()
    })
    assert.ok(pickerButton("Restaurantes"))

    await renderPickerSheet({ open: false })
    await renderPickerSheet({})

    const reopened = pickerButtonByLabel("Expandir Comida")
    assert.ok(reopened)
    assert.equal(reopened.getAttribute("aria-expanded"), "false")
    assert.equal(pickerButton("Restaurantes"), undefined)
  })

  it("no muestra control de expansión si la categoría no tiene hijas", async () => {
    const selected: string[] = []
    await renderPickerSheet({
      onSelect: (categoryId) => selected.push(categoryId),
    })

    assert.equal(pickerButtonByLabel("Expandir Transporte"), undefined)
    const transport = pickerButton("Transporte")
    assert.ok(transport, "falta la card de Transporte")
    await act(async () => {
      transport.click()
    })
    assert.deepEqual(selected, ["category-transport"])
  })

  it("en búsqueda abre los grupos con hijas coincidentes y se pueden colapsar", async () => {
    const selected: string[] = []
    let closed = 0
    await renderPickerSheet({
      onSelect: (categoryId) => selected.push(categoryId),
      onOpenChange: (open) => {
        if (!open) {
          closed += 1
        }
      },
    })

    await act(async () => {
      writeCategorySearch("Restaurantes")
    })

    await dom.waitForScreen(() => {
      assert.ok(pickerButton("Restaurantes"), "la hija que coincide no aparece")
    })
    const trigger = pickerButtonByLabel("Colapsar Comida")
    assert.ok(trigger, "el grupo con hija coincidente debe abrirse")
    assert.equal(trigger.getAttribute("aria-expanded"), "true")

    await act(async () => {
      trigger.click()
    })

    await dom.waitForScreen(() => {
      assert.equal(pickerButton("Restaurantes"), undefined)
    })
    assert.equal(trigger.getAttribute("aria-expanded"), "false")
    assert.deepEqual(selected, [])
    assert.equal(closed, 0)
  })

  it("muestra vacío cuando no hay categorías del tipo y cuando nada coincide", async () => {
    await renderPickerSheet({ categoryType: "INCOME" })
    assert.match(
      document.body.textContent ?? "",
      /No hay categorías de este tipo/
    )

    await renderPickerSheet({})
    await act(async () => {
      writeCategorySearch("zzz")
    })
    await dom.waitForScreen(() => {
      assert.match(
        document.body.textContent ?? "",
        /Ninguna categoría coincide/
      )
    })
  })

  it("en búsqueda por padre mantiene el grupo colapsado y se puede expandir", async () => {
    await renderPickerSheet({})
    await act(async () => {
      writeCategorySearch("Comida")
    })
    await dom.waitForScreen(() => {
      assert.ok(pickerButtonByLabel("Expandir Comida"))
    })
    assert.equal(pickerButton("Restaurantes"), undefined)

    const trigger = pickerButtonByLabel("Expandir Comida")
    assert.ok(trigger)
    await act(async () => {
      trigger.click()
    })
    assert.ok(pickerButton("Restaurantes"))
  })

  it("sin categoryType muestra tabs Gasto/Ingreso y filtra la lista activa", async () => {
    await renderPickerSheet({
      categoryType: null,
      categories: [...PICKER_CATEGORIES, INCOME_CATEGORY],
    })

    const tabs = Array.from(
      document.querySelectorAll<HTMLElement>('[role="tab"]')
    )
    assert.deepEqual(
      tabs.map((tab) => (tab.textContent ?? "").trim()),
      ["Gasto", "Ingreso"]
    )
    assert.ok(pickerButton("Comida"), "falta la categoría de gasto")
    assert.equal(pickerButton("Salario"), undefined)

    const incomeTab = tabs.find((tab) =>
      (tab.textContent ?? "").includes("Ingreso")
    )
    assert.ok(incomeTab)
    await act(async () => {
      incomeTab.click()
    })

    await dom.waitForScreen(() => {
      assert.ok(pickerButton("Salario"), "falta la categoría de ingreso")
      assert.equal(pickerButton("Comida"), undefined)
    })
  })

  it("usa initialCategoryType y si falta resuelve el tipo de la categoría elegida", async () => {
    const categories = [...PICKER_CATEGORIES, INCOME_CATEGORY]
    await renderPickerSheet({
      categoryType: null,
      categories,
      initialCategoryType: "INCOME",
    })
    assert.ok(pickerButton("Salario"))
    assert.equal(pickerButton("Comida"), undefined)

    await renderPickerSheet({ open: false })
    await renderPickerSheet({
      categoryType: null,
      categories,
      value: "category-salary",
    })
    assert.ok(pickerButton("Salario"))
    assert.equal(pickerButton("Comida"), undefined)
  })

  it("con categoryType fijo no pinta tabs", async () => {
    await renderPickerSheet({})
    assert.equal(document.querySelector('[role="tab"]'), null)
  })

  it("los tabs funcionan con búsqueda, selección múltiple y crear categoría", async () => {
    const changes: string[][] = []
    const created: string[] = []
    await renderPickerSheet({
      categoryType: null,
      categories: [...PICKER_CATEGORIES, INCOME_CATEGORY],
      multiple: true,
      value: [],
      onChange: (ids) => changes.push(ids),
      onCreate: (name) => created.push(name),
    })

    const incomeTab = Array.from(
      document.querySelectorAll<HTMLElement>('[role="tab"]')
    ).find((tab) => (tab.textContent ?? "").includes("Ingreso"))
    assert.ok(incomeTab)
    await act(async () => {
      incomeTab.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(pickerButton("Salario"))
    })

    await act(async () => {
      writeCategorySearch("Salario")
    })
    await dom.waitForScreen(() => {
      assert.ok(pickerButton("Salario"))
    })

    await act(async () => {
      writeCategorySearch("Bono")
    })
    await dom.waitForScreen(() => {
      const create = pickerButton("Crear")
      assert.ok(create, "falta crear categoría desde la búsqueda")
    })
    const create = pickerButton("Crear")
    assert.ok(create)
    await act(async () => {
      create.click()
    })
    assert.deepEqual(created, ["Bono"])

    await act(async () => {
      writeCategorySearch("")
    })
    await dom.waitForScreen(() => {
      assert.ok(pickerButton("Salario"))
    })
    const salary = pickerButton("Salario")
    assert.ok(salary)
    await act(async () => {
      salary.click()
    })
    assert.deepEqual(changes, [["category-salary"]])
  })

  it("pinta la fila Sin categoría como card con icono redondo y sin chevron", async () => {
    await renderPickerSheet({ noneLabel: "Todas las categorías" })
    const none = pickerButton("Todas las categorías")
    assert.ok(none, "falta la fila de ninguna categoría")
    assert.match(none.className, /rounded-2xl/)
    assert.match(none.className, /border-border/)
    assert.match(none.className, /bg-card/)
    assert.match(none.className, /cursor-pointer/)
    const media = none.querySelector("[data-slot='item-media']")
    assert.equal(media?.getAttribute("data-variant"), "icon")
    assert.equal(none.querySelector(".lucide-chevron-down"), null)
    assert.equal(none.querySelector(".lucide-chevron-right"), null)
  })

  it("en modo múltiple expande y togglea la hija sin cerrar", async () => {
    const changes: string[][] = []
    let closed = 0
    await renderPickerSheet({
      multiple: true,
      value: ["category-food"],
      onChange: (ids) => changes.push(ids),
      onOpenChange: (open) => {
        if (!open) {
          closed += 1
        }
      },
    })

    const trigger = pickerButtonByLabel("Expandir Comida")
    assert.ok(trigger)
    await act(async () => {
      trigger.click()
    })
    const child = pickerButton("Restaurantes")
    assert.ok(child)
    await act(async () => {
      child.click()
    })

    assert.deepEqual(changes, [["category-food", "category-restaurants"]])
    assert.equal(closed, 0)
  })
})
