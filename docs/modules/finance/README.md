# Finance (web)

Contrato de dominio: **backend** `personal-os-back/docs/modules/finance/`. Aquí solo UI.

| Documento                                                      | Contenido                                      |
| -------------------------------------------------------------- | ---------------------------------------------- |
| [dominio.md](./dominio.md)                                     | Cómo funciona hoy: modelo y flujos             |
| [overview.md](./overview.md)                                   | Gate, money, chrome                            |
| [capabilities/dashboard.md](./capabilities/dashboard.md)       | Resumen y estadísticas                         |
| [capabilities/wealth.md](./capabilities/wealth.md)             | Desglose del patrimonio y avisos               |
| [capabilities/catalog.md](./capabilities/catalog.md)           | Cuentas                                        |
| [capabilities/transactions.md](./capabilities/transactions.md) | Ledger UI                                      |
| [capabilities/planning.md](./capabilities/planning.md)         | Planificación, préstamos, cobros y metas       |
| [capabilities/sync.md](./capabilities/sync.md)                 | Correo: movido a Inteligencia (nota histórica) |
| [rules/gate.md](./rules/gate.md)                               | Módulo off, money, ruta muerta                 |
| [contracts/consumed-api.md](./contracts/consumed-api.md)       | Superficies → HTTP                             |

Estado y trabajo pendiente: GitHub Issues del repo. Los specs de los pendientes 01–18 y 18.1, ya implementados, quedan archivados en [docs/archive/pendientes/](../../archive/pendientes/README.md).

**No existe** listado `/finance/budgets`: el listado de presupuestos vive en `/finance/planning` y el detalle sí tiene ruta propia en `/finance/budgets/[budgetId]`. Cuentas, tarjetas, instituciones, categorías, comercios, movimientos y cobros se eliminan a la papelera con restauración (`POST <entidad>/:id/restore`); las suscripciones se cancelan, no se eliminan.

Alta y edición: movimiento, transferencia, préstamo, tarjeta e institución usan vista dedicada; cuenta, categoría, presupuesto, meta, aporte, cobro, registrar cobro y ajustar saldo siguen en sheet. Convenciones y componentes en [overview.md](./overview.md#convenciones-de-formularios).
