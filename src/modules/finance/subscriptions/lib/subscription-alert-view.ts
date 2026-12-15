import {
  financeMoneyDifference,
  formatFinanceMoney,
  moneySign,
  parseFinanceMoney,
  signedFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money.ts"
import type { FinanceSubscriptionAlert } from "@/src/modules/finance/shared/types/entities.types"

export type SubscriptionAlertPart =
  | { kind: "text"; text: string }
  | {
      kind: "money"
      value: string | number | null
      currency: string
      signed?: boolean
    }

export type SubscriptionAlertView = {
  title: string
  description: string
  descriptionParts: SubscriptionAlertPart[]
  badge: string | null
  badgePart: SubscriptionAlertPart | null
  badgeVariant: "danger" | "warning" | "secondary" | "info"
}

function alertText(text: string): SubscriptionAlertPart {
  return { kind: "text", text }
}

function alertMoney({
  value,
  currency,
  signed = false,
}: {
  value: string | number | null
  currency: string
  signed?: boolean
}): SubscriptionAlertPart {
  return { kind: "money", value, currency, signed }
}

function joinAlertParts(
  parts: readonly SubscriptionAlertPart[],
  display: FinanceMoneyDisplay
): string {
  return parts
    .map((part) => {
      if (part.kind === "text") {
        return part.text
      }
      const partDisplay = { ...display, currency: part.currency }
      if (part.signed) {
        const amount =
          typeof part.value === "number"
            ? part.value
            : part.value === null
              ? null
              : parseFinanceMoney(part.value)
        return amount === null ? "" : signedMoney(amount, partDisplay)
      }
      return money(part.value === null ? null : String(part.value), partDisplay)
    })
    .join("")
}

function money(value: string | null, display: FinanceMoneyDisplay): string {
  return formatFinanceMoney(value, display)
}

function signedMoney(value: number, display: FinanceMoneyDisplay): string {
  return signedFinanceMoney(value, display, moneySign(value))
}
function countdown(daysUntil: number | null): string | null {
  if (daysUntil === null) {
    return null
  }
  if (daysUntil <= 0) {
    return "Hoy"
  }
  return daysUntil === 1 ? "Mañana" : `en ${daysUntil} días`
}

/**
 * Copy of one alert for the Alerts sheet: what happened, the amounts behind it
 * and the badge that stands out on the right.
 */
export function subscriptionAlertView(input: {
  alert: FinanceSubscriptionAlert
  display: FinanceMoneyDisplay
}): SubscriptionAlertView {
  const { alert } = input
  const display = { ...input.display, currency: alert.currency }
  if (alert.kind === "PRICE_INCREASE") {
    const descriptionParts = [
      alertMoney({ value: alert.previousAmount, currency: alert.currency }),
      alertText(" → "),
      alertMoney({ value: alert.amount, currency: alert.currency }),
      alertText(` · desde el cobro del ${alert.date}`),
    ]
    return {
      title: `${alert.subscriptionName} subió de precio`,
      description: joinAlertParts(descriptionParts, display),
      descriptionParts,
      badge: alert.percent === null ? null : `+${alert.percent}%`,
      badgePart: null,
      badgeVariant: "danger",
    }
  }
  if (alert.kind === "AMOUNT_MISMATCH") {
    const difference = financeMoneyDifference(
      alert.expectedAmount,
      alert.amount
    )
    const descriptionParts = [
      alertText("Esperado "),
      alertMoney({ value: alert.expectedAmount, currency: alert.currency }),
      alertText(" · cobrado "),
      alertMoney({ value: alert.amount, currency: alert.currency }),
      alertText(` el ${alert.date}`),
    ]
    return {
      title: `${alert.subscriptionName} cobró distinto`,
      description: joinAlertParts(descriptionParts, display),
      descriptionParts,
      badge: difference === null ? null : signedMoney(difference, display),
      badgePart:
        difference === null
          ? null
          : alertMoney({
              value: difference,
              currency: alert.currency,
              signed: true,
            }),
      badgeVariant: "warning",
    }
  }
  if (alert.kind === "TRIAL_ENDING") {
    const descriptionParts = [
      alertText(`Vence el ${alert.date} · luego `),
      alertMoney({ value: alert.amount, currency: alert.currency }),
    ]
    return {
      title: `La prueba de ${alert.subscriptionName} termina`,
      description: joinAlertParts(descriptionParts, display),
      descriptionParts,
      badge: countdown(alert.daysUntil),
      badgePart: null,
      badgeVariant: "warning",
    }
  }
  if (alert.kind === "ANNUAL_RENEWAL") {
    const descriptionParts = [
      alertText(`${alert.date} · `),
      alertMoney({ value: alert.amount, currency: alert.currency }),
    ]
    return {
      title: `${alert.subscriptionName} se renueva pronto`,
      description: joinAlertParts(descriptionParts, display),
      descriptionParts,
      badge: countdown(alert.daysUntil),
      badgePart: null,
      badgeVariant: "warning",
    }
  }
  const descriptionParts = [
    alertText(`Esperado el ${alert.date} · `),
    alertMoney({ value: alert.amount, currency: alert.currency }),
  ]
  return {
    title: `${alert.subscriptionName}: cobro no registrado`,
    description: joinAlertParts(descriptionParts, display),
    descriptionParts,
    badge: "Sin registrar",
    badgePart: null,
    badgeVariant: "secondary",
  }
}
