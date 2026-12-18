# Settings — reglas de módulos

| ID           | Condición                 | Resultado                                                                                                                                  | Evidencia                         |
| ------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| `BR-SET-001` | Slug en `MODULE_REGISTRY` | Tiene entrada en Ajustes o en el sidebar según corresponda (`?sheet=`)                                                                     | `module-sheet-keys.ts`            |
| `BR-SET-002` | Apps en `MODULE_REGISTRY` | Cada app activa tiene ruta; `finance` tiene pantallas completas y `agenda`/`projects`/`health` son avisos «en camino» con enlace a Ajustes | `app/`, `enabled-app-nav.ts`      |
| `BR-SET-003` | Config finance            | Editable aquí y también por la tool `user_module_settings_update` del agente; `baseCurrency` solo cambia por `POST /finance/base-currency` | backend `users/contracts/http.md` |
| `BR-SET-004` | Invalidación              | Cambios de tools IA invalidan `['profile','me']`                                                                                           | `useAiSideEffects`                |

Keep Awake está en `MODULE_REGISTRY` para el sidebar fijo, pero no aparece como módulo de `user_modules` ni tiene configuración guardada.
