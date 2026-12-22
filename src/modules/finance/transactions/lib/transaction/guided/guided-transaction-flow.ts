export type TransactionGuidedStep =
  "category" | "destination" | "amount" | "done"

export type TransactionGuidedEvent =
  "categorySelected" | "destinationSelected" | "amountCommitted"

export function initialGuidedStep(isEdit: boolean): TransactionGuidedStep {
  return isEdit ? "done" : "category"
}

/**
 * Secuencia guiada del alta: categoría -> cuenta/tarjeta -> monto. En edición
 * no hay flujo automático y cualquier evento deja el paso en `done`.
 */
export function nextGuidedStep(
  step: TransactionGuidedStep,
  event: TransactionGuidedEvent,
  isEdit: boolean
): TransactionGuidedStep {
  if (isEdit || step === "done") {
    return "done"
  }
  switch (event) {
    case "categorySelected":
      return step === "category" ? "destination" : step
    case "destinationSelected":
      return step === "category" || step === "destination" ? "amount" : step
    case "amountCommitted":
      return step === "amount" ? "done" : step
    default: {
      const unhandled: never = event
      throw new Error(`Evento guiado no manejado: ${String(unhandled)}`)
    }
  }
}

/** Solo se abre el siguiente drawer cuando el anterior ya terminó de cerrar. */
export function shouldOpenGuidedPicker(input: {
  isEdit: boolean
  step: TransactionGuidedStep
  stepToOpen: "category" | "destination"
  pickerIsClosed: boolean
  alreadyOpened: boolean
}): boolean {
  if (input.isEdit || input.alreadyOpened || !input.pickerIsClosed) {
    return false
  }
  return input.step === input.stepToOpen
}

export function shouldFocusGuidedAmount(input: {
  isEdit: boolean
  step: TransactionGuidedStep
  pickerIsClosed: boolean
  alreadyFocused: boolean
}): boolean {
  if (input.isEdit || input.alreadyFocused || !input.pickerIsClosed) {
    return false
  }
  return input.step === "amount"
}

export type PickerHeader = {
  title: string
  description: string
}

export function transactionCategoryPickerHeader(input: {
  isEdit: boolean
  guidedStep: TransactionGuidedStep
}): PickerHeader {
  const guided = !input.isEdit && input.guidedStep === "category"
  return {
    title: guided ? "Paso 1 de 3 · Categoría" : "Categoría",
    description: "Elige la categoría del movimiento.",
  }
}

export function transactionDestinationPickerHeader(input: {
  isEdit: boolean
  guidedStep: TransactionGuidedStep
  type: "DEBIT" | "CREDIT"
}): PickerHeader {
  const guided = !input.isEdit && input.guidedStep === "destination"
  return {
    title: guided ? "Paso 2 de 3 · Cuenta o tarjeta" : "Cuenta o tarjeta",
    description:
      input.type === "CREDIT"
        ? "Elige la cuenta donde recibirás el dinero."
        : "Elige de dónde sale el dinero.",
  }
}
