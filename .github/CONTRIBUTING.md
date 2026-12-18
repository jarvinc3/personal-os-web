# Contribuir

Repositorio público de una sola persona. El flujo de trabajo completo vive en [AGENTS.md](../AGENTS.md) y este archivo solo resume lo que necesitas antes de abrir un cambio.

## Antes de tocar código

1. Lee el issue en GitHub. Si no existe, créalo con [docs/issue-conventions.md](../docs/issue-conventions.md) y agrégalo al Project 3.
2. Crea una rama corta por issue o fase y trabaja en una copia temporal con `git worktree add` fuera del checkout principal. Integra a `develop` por PR.
3. Escribe el commit en español con el formato `tipo(área): resumen`, por ejemplo `docs(readme): describir las apps del cliente`.

## Antes de cerrar

Todo cambio, incluida la documentación, corre:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
```

Un test en rojo significa que el cambio no está terminado.

## Changelog

Cada sesión actualiza `CHANGELOG.md` y la versión de `package.json` según [docs/versionado.md](../docs/versionado.md). Las reglas completas están en [docs/reference/changelog-guide.md](../docs/reference/changelog-guide.md).

## Límites

No se tocan `master`, producción, `.env` ni despliegues. El merge a `master` lo decide el dueño del repositorio.
