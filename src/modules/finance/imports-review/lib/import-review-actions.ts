import type { components } from "@/src/config/api-contract/api-schema"

type ImportReviewSchemas = components["schemas"]
type ContractImportReviewAction =
  ImportReviewSchemas["ResolveImportReviewDto"]["action"]

export type ImportReviewAction =
  ContractImportReviewAction | "CONFIRM_CARD_PAYMENT"

export type ImportReviewResolution =
  ImportReviewSchemas["ImportReviewResolutionResponseDto"]

export const IMPORT_REVIEW_ACTIONS = {
  setDate: "SET_DATE",
  setDestination: "SET_DESTINATION",
  linkReversal: "LINK_REVERSAL",
  discard: "DISCARD",
  confirmCardPayment: "CONFIRM_CARD_PAYMENT",
} as const satisfies Record<string, ImportReviewAction>

export type ImportReviewDestinationPlan =
  | { kind: "none" }
  | { kind: "ledger" }
  | { kind: "account" }
  | { kind: "card" }
  | { kind: "card-payment" }

export type ImportReviewPrimaryAction = Exclude<ImportReviewAction, "DISCARD">

export type ImportReviewPlan = {
  primaryAction: ImportReviewPrimaryAction | null
  destination: ImportReviewDestinationPlan
  showDate: boolean
  showOriginal: boolean
  proposalsLink: boolean
}

const NO_DESTINATION: ImportReviewDestinationPlan = { kind: "none" }
const LEDGER_DESTINATION: ImportReviewDestinationPlan = { kind: "ledger" }
const ACCOUNT_DESTINATION: ImportReviewDestinationPlan = { kind: "account" }
const CARD_DESTINATION: ImportReviewDestinationPlan = { kind: "card" }
const CARD_PAYMENT_DESTINATION: ImportReviewDestinationPlan = {
  kind: "card-payment",
}

function reasonPlan(input: {
  primaryAction: ImportReviewPrimaryAction | null
  destination: ImportReviewDestinationPlan
  showDate?: boolean
  showOriginal?: boolean
  proposalsLink?: boolean
}): ImportReviewPlan {
  return {
    primaryAction: input.primaryAction,
    destination: input.destination,
    showDate: input.showDate ?? false,
    showOriginal: input.showOriginal ?? false,
    proposalsLink: input.proposalsLink ?? false,
  }
}

const REVERSAL_PLAN = reasonPlan({
  primaryAction: "LINK_REVERSAL",
  destination: NO_DESTINATION,
  showOriginal: true,
})

const TRANSFER_ACCOUNT_PLAN = reasonPlan({
  primaryAction: "SET_DESTINATION",
  destination: ACCOUNT_DESTINATION,
  proposalsLink: true,
})

const DEFAULT_PLAN = reasonPlan({
  primaryAction: null,
  destination: NO_DESTINATION,
})

const DIRECT_PLANS: Record<string, ImportReviewPlan> = {
  CARD_PAYMENT_NOT_CONFIRMED: reasonPlan({
    primaryAction: "CONFIRM_CARD_PAYMENT",
    destination: CARD_PAYMENT_DESTINATION,
  }),
  CARD_PAYMENT_CARD_NOT_FOUND: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: CARD_DESTINATION,
  }),
  CARD_PAYMENT_CARD_NOT_CREDIT: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: CARD_DESTINATION,
  }),
  CARD_PAYMENT_CARD_AMBIGUOUS: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: CARD_DESTINATION,
  }),
  CARD_PAYMENT_SOURCE_ACCOUNT_NOT_FOUND: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: ACCOUNT_DESTINATION,
  }),
  CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: ACCOUNT_DESTINATION,
  }),
  NO_LEDGER_TARGET: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: LEDGER_DESTINATION,
    proposalsLink: true,
  }),
  AMBIGUOUS_LEDGER_TARGET: reasonPlan({
    primaryAction: "SET_DESTINATION",
    destination: LEDGER_DESTINATION,
    proposalsLink: true,
  }),
  TRANSACTION_DATE_MISSING: reasonPlan({
    primaryAction: "SET_DATE",
    destination: NO_DESTINATION,
    showDate: true,
  }),
  TRANSACTION_DATE_SUGGESTED: reasonPlan({
    primaryAction: "SET_DATE",
    destination: NO_DESTINATION,
    showDate: true,
  }),
}

const TRANSFER_ACCOUNT_PREFIX = "TRANSFER_ACCOUNT_"
const REVERSAL_PREFIX = "REVERSAL_"

/** Qué acción principal y qué campos pide el motivo que devolvió el back. */
export function resolveImportReviewPlan(
  reason: string | null
): ImportReviewPlan {
  if (!reason) {
    return DEFAULT_PLAN
  }
  const direct = DIRECT_PLANS[reason]
  if (direct) {
    return direct
  }
  if (reason.startsWith(TRANSFER_ACCOUNT_PREFIX)) {
    return TRANSFER_ACCOUNT_PLAN
  }
  if (reason.startsWith(REVERSAL_PREFIX)) {
    return REVERSAL_PLAN
  }
  return DEFAULT_PLAN
}

const PRIMARY_LABELS: Record<
  Exclude<ImportReviewPrimaryAction, "SET_DESTINATION">,
  string
> = {
  CONFIRM_CARD_PAYMENT: "Confirmar pago",
  SET_DATE: "Guardar fecha",
  LINK_REVERSAL: "Vincular original",
}

const DESTINATION_LABELS: Record<ImportReviewDestinationPlan["kind"], string> =
  {
    ledger: "Asignar destino",
    account: "Asignar cuenta",
    card: "Asignar tarjeta",
    "card-payment": "Asignar destino",
    none: "Asignar destino",
  }

export function importReviewPrimaryLabel(
  plan: ImportReviewPlan
): string | null {
  const action = plan.primaryAction
  if (!action) {
    return null
  }
  if (action === "SET_DESTINATION") {
    return DESTINATION_LABELS[plan.destination.kind]
  }
  return PRIMARY_LABELS[action]
}

const SUCCESS_MESSAGES: Record<ImportReviewAction, string> = {
  DISCARD: "Import descartado",
  LINK_REVERSAL: "Reverso vinculado",
  CONFIRM_CARD_PAYMENT: "Pago de tarjeta confirmado",
  SET_DATE: "Fecha actualizada",
  SET_DESTINATION: "Destino actualizado",
}

export function importReviewSuccessMessage(action: ImportReviewAction): string {
  return SUCCESS_MESSAGES[action]
}
