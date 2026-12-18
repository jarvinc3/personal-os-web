# AI (web, histórico)

> **Histórico.** La web no tiene módulo `src/modules/ai/` ni ruta `/chat` desde AI-0. El chat vigente se implementó con AI-9 y vive en el overlay global de [Intelligence](../intelligence/README.md): [agent-overlay.md](../intelligence/agent-overlay.md). Estos documentos conservan el diseño del runtime retirado y no describen código vigente.

| Documento                                                                    | Contenido histórico            |
| ---------------------------------------------------------------------------- | ------------------------------ |
| [overview.md](./overview.md)                                                 | Alcance y selector retirados   |
| [capabilities/chat.md](./capabilities/chat.md)                               | Stream, fallback, idempotencia |
| [capabilities/context-and-actions.md](./capabilities/context-and-actions.md) | Módulo, cards, side effects    |
| [rules/chat.md](./rules/chat.md)                                             | `BR-AI-001`–`005`              |
| [contracts/consumed-api.md](./contracts/consumed-api.md)                     | REST + WS antiguos             |
