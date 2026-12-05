import { APP_ROUTES } from "@/src/shared/constants/app-routes"

export function institutionCardFormHref(institutionId: string): string {
  return `${APP_ROUTES.app.financeCardNew}?institutionId=${institutionId}`
}

export function institutionLoanFormHref(institutionId: string): string {
  return `${APP_ROUTES.app.financeLoanNew}?institutionId=${institutionId}`
}
