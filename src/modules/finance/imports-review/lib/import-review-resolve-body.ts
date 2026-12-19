import type { PayloadResult } from "@/src/modules/finance/shared/lib/ledger/form/ledger-fields"
import { wallClockToIso } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import {
  IMPORT_REVIEW_ACTIONS,
  type ImportReviewAction,
  type ImportReviewDestinationPlan,
  type ImportReviewPlan,
  type ImportReviewPrimaryAction,
} from "@/src/modules/finance/imports-review/lib/import-review-actions"

export type ImportReviewResolveBody =
  | { action: "SET_DATE"; transactionDate: string }
  | { action: "SET_DESTINATION"; accountId?: string; cardId?: string }
  | { action: "LINK_REVERSAL"; originalTransactionId: string }
  | { action: "CONFIRM_CARD_PAYMENT"; cardId?: string; accountId?: string }
  | { action: "DISCARD"; reason: string }

export type ImportReviewSelection = {
  date: string
  destination: string
  card: string
  account: string
  originalTransactionId: string
}

export type ImportReviewResolveInput = {
  action: ImportReviewAction
  transactionDate?: string
  destination?: string
  cardId?: string
  accountId?: string
  originalTransactionId?: string
  reason?: string
}

const DISCARD_REASON_MAX_LENGTH = 500

function optionalText(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function buildSetDateBody(
  input: ImportReviewResolveInput
): PayloadResult<ImportReviewResolveBody> {
  const transactionDate = optionalText(input.transactionDate)
  if (!transactionDate) {
    return { ok: false, error: "Elige una fecha para el movimiento" }
  }
  return {
    ok: true,
    body: { action: IMPORT_REVIEW_ACTIONS.setDate, transactionDate },
  }
}

function buildSetDestinationBody(
  input: ImportReviewResolveInput
): PayloadResult<ImportReviewResolveBody> {
  const target = splitLedgerTarget(input.destination)
  const accountId = optionalText(input.accountId) ?? target.accountId
  const cardId = optionalText(input.cardId) ?? target.cardId
  if (!accountId && !cardId) {
    return { ok: false, error: "Elige una cuenta o una tarjeta" }
  }
  return {
    ok: true,
    body: {
      action: IMPORT_REVIEW_ACTIONS.setDestination,
      ...(accountId ? { accountId } : {}),
      ...(cardId ? { cardId } : {}),
    },
  }
}

function buildLinkReversalBody(
  input: ImportReviewResolveInput
): PayloadResult<ImportReviewResolveBody> {
  const originalTransactionId = optionalText(input.originalTransactionId)
  if (!originalTransactionId) {
    return { ok: false, error: "Elige el movimiento original" }
  }
  return {
    ok: true,
    body: {
      action: IMPORT_REVIEW_ACTIONS.linkReversal,
      originalTransactionId,
    },
  }
}

function buildConfirmCardPaymentBody(
  input: ImportReviewResolveInput
): PayloadResult<ImportReviewResolveBody> {
  const target = splitLedgerTarget(input.destination)
  const cardId = optionalText(input.cardId) ?? target.cardId
  const accountId = optionalText(input.accountId) ?? target.accountId
  return {
    ok: true,
    body: {
      action: IMPORT_REVIEW_ACTIONS.confirmCardPayment,
      ...(cardId ? { cardId } : {}),
      ...(accountId ? { accountId } : {}),
    },
  }
}

function buildDiscardBody(
  input: ImportReviewResolveInput
): PayloadResult<ImportReviewResolveBody> {
  const reason = optionalText(input.reason)
  if (!reason) {
    return { ok: false, error: "Escribe el motivo para descartar" }
  }
  if (reason.length > DISCARD_REASON_MAX_LENGTH) {
    return {
      ok: false,
      error: "El motivo no puede pasar de 500 caracteres",
    }
  }
  return { ok: true, body: { action: IMPORT_REVIEW_ACTIONS.discard, reason } }
}

const RESOLVE_BUILDERS: Record<
  ImportReviewAction,
  (input: ImportReviewResolveInput) => PayloadResult<ImportReviewResolveBody>
> = {
  [IMPORT_REVIEW_ACTIONS.setDate]: buildSetDateBody,
  [IMPORT_REVIEW_ACTIONS.setDestination]: buildSetDestinationBody,
  [IMPORT_REVIEW_ACTIONS.linkReversal]: buildLinkReversalBody,
  [IMPORT_REVIEW_ACTIONS.confirmCardPayment]: buildConfirmCardPaymentBody,
  [IMPORT_REVIEW_ACTIONS.discard]: buildDiscardBody,
}

export function buildImportReviewResolveBody(
  input: ImportReviewResolveInput
): PayloadResult<ImportReviewResolveBody> {
  return RESOLVE_BUILDERS[input.action](input)
}

const DESTINATION_SELECTORS: Record<
  ImportReviewDestinationPlan["kind"],
  (selection: ImportReviewSelection) => string
> = {
  card: (selection) => selection.card,
  account: (selection) => selection.account,
  ledger: (selection) => selection.destination,
  "card-payment": () => "",
  none: () => "",
}

function selectedDestination(
  destination: ImportReviewDestinationPlan,
  selection: ImportReviewSelection
): string {
  return DESTINATION_SELECTORS[destination.kind](selection)
}

const PLAN_BODY_BUILDERS: Record<
  ImportReviewPrimaryAction,
  (
    plan: ImportReviewPlan,
    selection: ImportReviewSelection,
    timeZone: string
  ) => PayloadResult<ImportReviewResolveBody>
> = {
  SET_DATE: (_plan, selection, timeZone) =>
    buildImportReviewResolveBody({
      action: IMPORT_REVIEW_ACTIONS.setDate,
      transactionDate: wallClockToIso(selection.date, timeZone),
    }),
  SET_DESTINATION: (plan, selection) =>
    buildImportReviewResolveBody({
      action: IMPORT_REVIEW_ACTIONS.setDestination,
      destination: selectedDestination(plan.destination, selection),
    }),
  CONFIRM_CARD_PAYMENT: (_plan, selection) => {
    const card = splitLedgerTarget(selection.card)
    const account = splitLedgerTarget(selection.account)
    return buildImportReviewResolveBody({
      action: IMPORT_REVIEW_ACTIONS.confirmCardPayment,
      cardId: card.cardId,
      accountId: account.accountId,
    })
  },
  LINK_REVERSAL: (_plan, selection) =>
    buildImportReviewResolveBody({
      action: IMPORT_REVIEW_ACTIONS.linkReversal,
      originalTransactionId: selection.originalTransactionId,
    }),
}

export function buildImportReviewPlanBody(
  plan: ImportReviewPlan,
  selection: ImportReviewSelection,
  timeZone: string
): PayloadResult<ImportReviewResolveBody> | null {
  if (!plan.primaryAction) {
    return null
  }
  return PLAN_BODY_BUILDERS[plan.primaryAction](plan, selection, timeZone)
}
