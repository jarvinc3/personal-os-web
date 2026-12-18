# ADR-002: Formato money en Finance UI

- Estado: `accepted`
- Origen: decisión de producto aplicada en `src/modules/finance/shared/lib/money/money.ts`

## Decisión

El API serializa money como **string**. El cliente parsea a number solo para inputs/writes. No sumar monedas distintas en el cliente; usar balance-sheet.
