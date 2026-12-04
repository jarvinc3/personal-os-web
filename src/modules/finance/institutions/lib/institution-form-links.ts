import { APP_ROUTES } from "@/src/shared/constants/app-routes"

/** New card form of an institution, opened from the institution detail. */
export function institutionCardFormHref(institutionId: string): string {
  return `${APP_ROUTES.app.financeCardNew}?institutionId=${institutionId}`
}

/** New loan form of an institution, opened from the institution detail. */
export function institutionLoanFormHref(institutionId: string): string {
  return `${APP_ROUTES.app.financeLoanNew}?institutionId=${institutionId}`
}
