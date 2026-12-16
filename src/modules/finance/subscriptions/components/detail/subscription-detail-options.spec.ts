import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  BanknoteArrowDownIcon,
  CircleSlashIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
} from "lucide-react"

import { buildSubscriptionDetailOptions } from "./subscription-detail-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onEdit: () => calls.push("edit"),
      onPause: () => calls.push("pause"),
      onResume: () => calls.push("resume"),
      onRegisterPayment: () => calls.push("register-payment"),
      onCancel: () => calls.push("cancel"),
    },
  }
}

describe("buildSubscriptionDetailOptions", () => {
  it("ofrece editar primero, pausar y cancelar al final en una suscripción activa", () => {
    const { actions } = actionsOf()

    const options = buildSubscriptionDetailOptions({
      status: "ACTIVE",
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "pause", "register-payment", "cancel"]
    )
    assert.deepEqual(
      options.map((option) => option.title),
      ["Editar suscripción", "Pausar", "Registrar pago", "Cancelar suscripción"]
    )
    assert.deepEqual(
      options.map((option) => option.icon),
      [PencilIcon, PauseIcon, BanknoteArrowDownIcon, CircleSlashIcon]
    )
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("marca pausar y cancelar como acciones rápidas", () => {
    const { actions } = actionsOf()

    const options = buildSubscriptionDetailOptions({
      status: "ACTIVE",
      busy: false,
      actions,
    })

    assert.equal(
      options.find((option) => option.id === "pause")?.quickAction,
      true
    )
    assert.equal(
      options.find((option) => option.id === "cancel")?.quickAction,
      true
    )
    assert.equal(
      options.find((option) => option.id === "edit")?.quickAction,
      undefined
    )
    assert.equal(
      options.find((option) => option.id === "register-payment")?.quickAction,
      undefined
    )
  })

  it("ofrece reanudar en una pausada y no ofrece pausar", () => {
    const { actions } = actionsOf()

    const options = buildSubscriptionDetailOptions({
      status: "PAUSED",
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "resume", "register-payment", "cancel"]
    )
    const statusOption = options.find((option) => option.id === "resume")
    assert.equal(statusOption?.title, "Reanudar")
    assert.equal(statusOption?.icon, PlayIcon)
    assert.equal(
      options.some((option) => option.title === "Pausar"),
      false
    )
  })

  it("ofrece reactivar en una cancelada y no ofrece cancelar", () => {
    const { actions } = actionsOf()

    const options = buildSubscriptionDetailOptions({
      status: "CANCELLED",
      busy: false,
      actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "resume", "register-payment"]
    )
    const statusOption = options.find((option) => option.id === "resume")
    assert.equal(statusOption?.title, "Reactivar")
    assert.equal(
      options.some((option) => option.id === "cancel"),
      false
    )
    assert.equal(
      options.find((option) => option.id === "register-payment")?.disabled,
      true
    )
  })

  it("deshabilita las acciones de estado y cancelar mientras hay trabajo en curso", () => {
    const { actions } = actionsOf()

    const options = buildSubscriptionDetailOptions({
      status: "ACTIVE",
      busy: true,
      actions,
    })

    assert.equal(
      options.find((option) => option.id === "pause")?.disabled,
      true
    )
    assert.equal(
      options.find((option) => option.id === "cancel")?.disabled,
      true
    )
    assert.equal(
      options.find((option) => option.id === "edit")?.disabled,
      undefined
    )
  })

  it("llama a la acción de cada opción", () => {
    const { actions, calls } = actionsOf()
    const options = buildSubscriptionDetailOptions({
      status: "ACTIVE",
      busy: false,
      actions,
    })

    for (const option of options) {
      option.onPress()
    }

    assert.deepEqual(calls, ["edit", "pause", "register-payment", "cancel"])
  })
})
