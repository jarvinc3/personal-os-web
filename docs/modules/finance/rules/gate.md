# Finance — reglas de cliente

Dominio ledger/money: backend `BR-FIN-*`. Aquí solo UX y consumo.

| ID             | Condición                        | Resultado                                                                                                                         | Evidencia                                  |
| -------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `BR-FIN-W-001` | Módulo finance `isEnabled=false` | CTA Settings `?sheet=finance-sheet`; **no** llama `/finance/*`                                                                    | `useFinanceEnabled`                        |
| `BR-FIN-W-002` | Lecturas money                   | Decimal **strings**; writes **numbers**                                                                                           | `parseFinanceMoney` / `formatFinanceMoney` |
| `BR-FIN-W-003` | Loan `interestRate`              | UI % → API fracción 0–1                                                                                                           | planning                                   |
| `BR-FIN-W-004` | Presupuestos                     | UI en `/finance/planning`; cuentas y cobros se archivan o eliminan a la papelera con restauración (las suscripciones se cancelan) | planning + catalog                         |
| `BR-FIN-W-005` | Nav de Finanzas                  | Cuatro secciones: Movimientos, Planificación, Suscripciones y Productos; la raíz `/finance` es el Resumen                         | `FINANCE_NAV_ITEMS`                        |
