import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  AGENT_ACTIVITY_PAGE_SIZE,
  ALL_AGENT_ACTIVITY_MODULES,
  ALL_AGENT_ACTIVITY_STATES,
  agentActivityModuleOptions,
  agentActivityQueryPath,
  agentActivityStateOptions,
  isAgentActivityStateFilter,
} from "@/src/modules/intelligence/lib/activity/agent-activity-filters"
import type { AgentActivityItem } from "@/src/modules/intelligence/types/agent-activity.types"

function activityItem(targetModule: string, id: string): AgentActivityItem {
  return {
    id,
    actionType: "finance_budget_update_limit",
    targetModule,
    title: "Tope de Comida 6,500 → 8,000",
    origin: "chat",
    status: "SUCCESS",
    outcome: "EXECUTED",
    createdAt: "2026-12-09T14:32:00.000Z",
    executedAt: null,
    undoable: true,
    undoBlockedCode: null,
    undoBlockedReason: null,
  }
}

describe("agentActivityModuleOptions", () => {
  it("sin acciones deja solo la opción de todos los módulos", () => {
    assert.deepEqual(
      agentActivityModuleOptions({
        items: [],
        selectedModule: ALL_AGENT_ACTIVITY_MODULES,
      }),
      [{ value: ALL_AGENT_ACTIVITY_MODULES, label: "Todos los módulos" }]
    )
  })

  it("lista los módulos cargados una sola vez y por nombre visible", () => {
    const options = agentActivityModuleOptions({
      items: [
        activityItem("finance", "1"),
        activityItem("finance", "2"),
        activityItem(" agenda ", "3"),
      ],
      selectedModule: ALL_AGENT_ACTIVITY_MODULES,
    })

    assert.deepEqual(options, [
      { value: ALL_AGENT_ACTIVITY_MODULES, label: "Todos los módulos" },
      { value: "agenda", label: "Agenda" },
      { value: "finance", label: "Finanzas" },
    ])
  })

  it("conserva el módulo elegido aunque todavía no haya filas suyas", () => {
    const options = agentActivityModuleOptions({
      items: [activityItem("finance", "1")],
      selectedModule: "projects",
    })

    assert.deepEqual(
      options.map((option) => option.value),
      [ALL_AGENT_ACTIVITY_MODULES, "finance", "projects"]
    )
    assert.equal(
      options.find((option) => option.value === "projects")?.label,
      "Proyectos"
    )
  })
})

describe("agentActivityStateOptions", () => {
  it("empieza por todos y sigue con los estados del historial", () => {
    const options = agentActivityStateOptions()

    assert.deepEqual(
      options.map((option) => option.value),
      [
        ALL_AGENT_ACTIVITY_STATES,
        "pending",
        "applied",
        "failed",
        "cancelled",
        "undone",
      ]
    )
    assert.deepEqual(
      options.slice(1).map((option) => option.label),
      ["Pendiente", "Aplicada", "Falló", "Cancelada", "Deshecha"]
    )
  })
})

describe("isAgentActivityStateFilter", () => {
  it("acepta los estados del historial y la opción de todos", () => {
    assert.equal(isAgentActivityStateFilter(ALL_AGENT_ACTIVITY_STATES), true)
    assert.equal(isAgentActivityStateFilter("applied"), true)
    assert.equal(isAgentActivityStateFilter("undone"), true)
  })

  it("rechaza cualquier otro valor del selector", () => {
    assert.equal(isAgentActivityStateFilter("running"), false)
    assert.equal(isAgentActivityStateFilter(""), false)
  })
})

describe("agentActivityQueryPath", () => {
  it("pide la primera página sin filtros", () => {
    assert.equal(
      agentActivityQueryPath({
        cursor: null,
        module: ALL_AGENT_ACTIVITY_MODULES,
        state: ALL_AGENT_ACTIVITY_STATES,
      }),
      `/intelligence/actions?limit=${AGENT_ACTIVITY_PAGE_SIZE}`
    )
  })

  it("repite filtros y cursor en la página siguiente", () => {
    const path = agentActivityQueryPath({
      cursor: "abc+/=",
      module: "finance",
      state: "applied",
    })

    assert.equal(
      path,
      `/intelligence/actions?limit=${AGENT_ACTIVITY_PAGE_SIZE}&module=finance&state=applied&cursor=abc%2B%2F%3D`
    )
  })
})
