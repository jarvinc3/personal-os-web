export type ReconciliationSheetTarget = {
  kind: "account" | "card"
  id: string
  currency: string
  name: string
  balance: string
}
