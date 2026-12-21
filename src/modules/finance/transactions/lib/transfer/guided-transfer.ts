export type GuidedTransferStep = "from" | "to" | "amount" | "done"

export type GuidedTransferEvent = "fromSelected" | "toSelected"

export function initialGuidedTransferStep(isEdit: boolean): GuidedTransferStep {
  return isEdit ? "done" : "from"
}

/** En edición no hay flujo automático y cualquier evento queda en `done`. */
export function nextGuidedTransferStep(
  step: GuidedTransferStep,
  event: GuidedTransferEvent,
  isEdit: boolean
): GuidedTransferStep {
  if (isEdit || step === "done") {
    return "done"
  }
  switch (event) {
    case "fromSelected":
      return step === "from" ? "to" : step
    case "toSelected":
      return step === "to" ? "amount" : step
    default: {
      const unhandled: never = event
      throw new Error(
        `Evento guiado de transferencia no manejado: ${String(unhandled)}`
      )
    }
  }
}

/**
 * Al elegir origen en una transferencia nueva el drawer no se cierra: el padre
 * lo reemplaza por el de destino. En edición o fuera del flujo sí se cierra.
 */
export function shouldReplacePickerAfterTarget(input: {
  isEdit: boolean
  step: GuidedTransferStep
  selected: "from" | "to"
}): boolean {
  return !input.isEdit && input.selected === "from" && input.step === "from"
}

export function shouldFocusTransferAmount(input: {
  isEdit: boolean
  step: GuidedTransferStep
  pickerIsClosed: boolean
  alreadyFocused: boolean
}): boolean {
  if (input.isEdit || input.alreadyFocused || !input.pickerIsClosed) {
    return false
  }
  return input.step === "amount"
}
