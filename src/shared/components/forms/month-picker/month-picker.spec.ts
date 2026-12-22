import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type MonthPickerModule =
  typeof import("@/src/shared/components/forms/month-picker")

let picker: MonthPickerModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  picker = await import("@/src/shared/components/forms/month-picker")
})

after(async () => {
  await dom?.cleanup()
})

const FIXED_DATE = new Date(2026, 9, 14)

function trigger(): HTMLButtonElement | null {
  return dom.container.querySelector<HTMLButtonElement>(
    'button[aria-haspopup="dialog"]'
  )
}

function drawerPopup(): HTMLElement | null {
  return window.document.querySelector<HTMLElement>(
    '[data-slot="drawer-popup"]'
  )
}

function buttonByText(text: string): HTMLButtonElement | undefined {
  return [
    ...window.document.querySelectorAll<HTMLButtonElement>("button"),
  ].find((button) => button.textContent?.trim() === text)
}

function dayButton(label: string): HTMLButtonElement | null {
  return dom.container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  )
}

async function renderPicker(
  props: Partial<
    import("@/src/shared/components/forms/month-picker").MonthPickerProps
  >
) {
  await dom.render(null)
  await dom.render(
    createElement(picker.MonthPicker, {
      value: FIXED_DATE,
      onChange: () => {},
      locale: "es-DO",
      ...props,
    })
  )
}

describe("MonthPicker", () => {
  it("muestra el mes y año y abre la hoja con las tres ruedas", async () => {
    await renderPicker({})

    assert.match(trigger()?.textContent ?? "", /Octubre 2026/)
    await act(async () => {
      trigger()?.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(drawerPopup(), "la hoja no se abrió")
    })

    const popup = drawerPopup()
    assert.match(popup?.textContent ?? "", /Seleccionar fecha/)
    const groups = [
      ...(popup?.querySelectorAll('[role="group"][aria-label]') ?? []),
    ].map((group) => group.getAttribute("aria-label"))
    assert.deepEqual(groups, ["Día", "Mes", "Año"])
  })

  it("sin onSelectMonth no muestra la acción de ir al mes", async () => {
    await renderPicker({})

    await act(async () => {
      trigger()?.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonByText("Confirmar"))
    })

    assert.equal(buttonByText("Ir al mes"), undefined)
  })

  it("Ir al mes entrega el borrador y cierra la hoja", async () => {
    const selectedMonths: Date[] = []
    await renderPicker({
      onSelectMonth: (date) => selectedMonths.push(date),
    })

    await act(async () => {
      trigger()?.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonByText("Ir al mes"))
    })
    await act(async () => {
      buttonByText("Ir al mes")?.click()
    })

    assert.equal(selectedMonths.length, 1)
    assert.equal(selectedMonths[0]?.getTime(), FIXED_DATE.getTime())
    assert.equal(trigger()?.getAttribute("aria-expanded"), "false")
  })

  it("Confirma entrega la fecha del borrador", async () => {
    const confirmed: Date[] = []
    await renderPicker({ onConfirm: (date) => confirmed.push(date) })

    await act(async () => {
      trigger()?.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonByText("Confirmar"))
    })
    await act(async () => {
      buttonByText("Confirmar")?.click()
    })

    assert.equal(confirmed.length, 1)
    assert.equal(confirmed[0]?.getTime(), FIXED_DATE.getTime())
  })

  it("al tocar un día de la cuadrícula entrega esa fecha", async () => {
    const changes: Date[] = []
    await renderPicker({
      variant: "month",
      onChange: (date) => changes.push(date),
    })

    const day = dayButton("20 oct 2026")
    assert.ok(day, "no encontré el día 20")
    assert.equal(day.getAttribute("aria-pressed"), "false")
    await act(async () => {
      day.click()
    })

    assert.equal(changes.length, 1)
    assert.equal(changes[0]?.getTime(), new Date(2026, 9, 20).getTime())
  })

  it("deshabilita la flecha de mes cuando alcanza el mínimo", async () => {
    const changes: Date[] = []
    await renderPicker({
      onChange: (date) => changes.push(date),
      min: new Date(2026, 9, 1),
      max: new Date(2026, 11, 31),
    })

    const prev = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Mes anterior"]'
    )
    const next = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Mes siguiente"]'
    )
    assert.equal(prev?.disabled, true)
    assert.equal(next?.disabled, false)

    await act(async () => {
      next?.click()
    })
    assert.equal(changes[0]?.getTime(), new Date(2026, 10, 14).getTime())
  })

  it("avisa onNavigate al pulsar una flecha de mes", async () => {
    const navigated: Date[] = []
    await renderPicker({
      onChange: () => {},
      onNavigate: (date) => navigated.push(date),
    })

    const next = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Mes siguiente"]'
    )
    await act(async () => {
      next?.click()
    })

    assert.equal(navigated.length, 1)
    assert.equal(navigated[0]?.getTime(), new Date(2026, 10, 14).getTime())
  })

  it("reserva onNavigate para las flechas y el swipe, no para la hoja", async () => {
    const navigated: Date[] = []
    const confirmed: Date[] = []
    await renderPicker({
      onChange: () => {},
      onNavigate: (date) => navigated.push(date),
      onConfirm: (date) => confirmed.push(date),
    })

    await act(async () => {
      trigger()?.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonByText("Confirmar"))
    })
    await act(async () => {
      buttonByText("Confirmar")?.click()
    })

    assert.equal(navigated.length, 0)
    assert.equal(confirmed.length, 1)
  })

  it("en week muestra las flechas dobles solo si se piden", async () => {
    await renderPicker({ variant: "week", showMonthArrows: true })
    assert.equal(
      dom.container.querySelectorAll('button[aria-label="Mes anterior"]')
        .length,
      1
    )
    assert.equal(
      dom.container.querySelectorAll('button[aria-label="Semana anterior"]')
        .length,
      1
    )

    await renderPicker({ variant: "week", showMonthArrows: false })
    assert.equal(
      dom.container.querySelectorAll('button[aria-label="Mes anterior"]')
        .length,
      0
    )
  })

  it("puede ocultar las flechas de periodo y mantener la hoja funcionando", async () => {
    await renderPicker({ align: "start", showNavControls: false })

    assert.equal(
      dom.container.querySelectorAll('button[aria-label="Mes anterior"]')
        .length,
      0
    )
    assert.equal(
      dom.container.querySelectorAll('button[aria-label="Mes siguiente"]')
        .length,
      0
    )
    await act(async () => {
      trigger()?.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(buttonByText("Confirmar"))
    })
    assert.ok(drawerPopup())
  })
})
