import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildEvidenceRunActions } from "@/src/modules/intelligence/components/messages/evidence/evidence-run-actions"
import type { AiAnalysisRunSummary } from "@/src/modules/intelligence/types/intelligence.types"

function run(
  overrides: Partial<AiAnalysisRunSummary> = {}
): AiAnalysisRunSummary {
  return {
    id: "run-1",
    datasetId: "dataset-1",
    mode: "EVALUATE",
    status: "COMPLETED",
    observationSequence: "1",
    verificationSequence: "1",
    consentRevision: "1",
    reproductionStatus: "COMPLETE",
    missingEvidence: {},
    projectorVersion: "1",
    policyVersion: "1",
    pipelineVersion: "1",
    detectorVersion: null,
    promptVersion: null,
    schemaVersion: null,
    configuration: {},
    metrics: null,
    startedAt: "2026-12-10T11:00:00.000Z",
    completedAt: "2026-12-10T12:00:00.000Z",
    error: null,
    ...overrides,
  }
}

describe("buildEvidenceRunActions", () => {
  it("ofrece Comparar como acción rápida y Reejecutar cuando aplica", () => {
    const actions = buildEvidenceRunActions({
      run: run(),
      selected: false,
      reevaluating: false,
      onToggleSelect: () => {},
      onReevaluate: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Comparar", "Reejecutar"]
    )
    assert.equal(actions[0]?.quickAction, true)
    assert.equal(actions[1]?.quickAction, undefined)
  })

  it("cambia la etiqueta cuando la ejecución ya está seleccionada", () => {
    const actions = buildEvidenceRunActions({
      run: run(),
      selected: true,
      reevaluating: false,
      onToggleSelect: () => {},
      onReevaluate: () => {},
    })

    assert.equal(actions[0]?.label, "Quitar de la comparación")
  })

  it("no ofrece Reejecutar cuando la ejecución no es evaluable o no terminó", () => {
    const actions = buildEvidenceRunActions({
      run: run({ mode: "TRAIN", status: "FAILED" }),
      selected: false,
      reevaluating: false,
      onToggleSelect: () => {},
      onReevaluate: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Comparar"]
    )
  })
})
