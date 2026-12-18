# Correo y Gmail (movido a Inteligencia)

La antigua vista `/finance/sync`, sus endpoints `email-sync/*` y la configuración `emailSync.*` se retiraron. La conexión de Gmail, la sincronización con cursor, la cola de revisión y el consentimiento viven ahora en el módulo Inteligencia: ver [docs/modules/intelligence/README.md](../../intelligence/README.md) y el contrato del back [email-intelligence.md](../../../../../personal-os-back/docs/modules/intelligence/capabilities/email-intelligence.md).

Finance consume señales desde `FinanceSignalConsumer` y muestra los imports pendientes en `/finance/imports/review`; las propuestas de producto detectadas en correos se aprueban en `/finance/products/email-proposals`.
