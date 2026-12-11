# Galerías de referencia

Herramienta de referencia visual, permanente y visible en producción. Se abre solo desde Ajustes → Apariencia, con un atajo por galería. No lee ni escribe datos del usuario ni llama al back.

- `card-gallery/`: cards reales de cada entidad con sus variantes (#272). Rutas: `/settings/appearance/cards` y `/settings/appearance/cards/<entidad>`.
- `chart-gallery/`: las gráficas SVG propias, un tipo por entrada y todas sus variantes. Rutas: `/settings/appearance/charts` y `/settings/appearance/charts/<tipo>`. El catálogo vive en `catalog/variants/<grupo>.tsx` y los datos de ejemplo en `catalog/demo-data.ts`.
- `ui-gallery/`: componentes compartidos por propósito (#307, #341, #417). Rutas:
  - `/settings/appearance/components`: índice con búsqueda de todos los componentes de `src/shared/components/ui/` y de los wrappers de dominio. La búsqueda resalta lo que coincide y cada categoría tiene su propio buscador.
  - `/settings/appearance/components/<categoría>`: fichas de una categoría.
  - `/settings/appearance/components/<categoría>/<componente>`: documentación del componente con vista previa y código, descripción, uso copiable, composición, variantes y estados, y API.
- Datos: `card-gallery/fixtures/`, `ui-gallery/fixtures/` y `chart-gallery/catalog/demo-data.ts`, siempre falsos y con formato de moneda y fecha fijos. No dependen del perfil ni del día.
- Toques: no ejecutan la acción real; muestran «Toque simulado» (`card-gallery/gallery-tap.tsx` y `ui-gallery/simulated-tap.ts`).
- Sheets de ejemplo: se abren con `useSheetParam` (`?sheet=ejemplo&sheetId=…`), así la URL cambia y Atrás los cierra.

## Mantener la galería de cards

Cada sub-issue de #271 actualiza su entrada con las variantes definitivas del componente real. Al añadir o cambiar una variante:

1. Añade o ajusta el variant en `card-gallery/variants/<entidad>.tsx` con `label`, `propLabel`, `height` y `render`.
2. Usa la card real del módulo; solo si no existe todavía, un borrador de `card-gallery/drafts/` con `isDraft: true`. Los borradores muestran la marca «Borrador» y desaparecen cuando su issue los mueve al módulo.
3. Comprueba en `/settings/appearance/cards/<entidad>` que se pinta con datos de ejemplo y sin desbordes a 360 px.

## Mantener la galería de gráficas

Cada tipo de gráfica vive en `src/shared/components/charts/<tipo>/` y su entrada en `chart-gallery/catalog/variants/<grupo>.tsx`. Al añadir o cambiar una variante:

1. Usa el componente real del set (`BarChart`, `AreaChart`, `DonutChart`, etc.); no hay maquetas.
2. Añade la variante con `id`, `label`, `code` y `render({ replayKey, dataVersion })`. El `code` es el código exacto que se pinta, sin constantes internas.
3. Los datos de ejemplo van en `catalog/demo-data.ts`; las series derivadas, en el mismo archivo o en un ayudante del catálogo.
4. El tooltip, el hover y la entrada son del set, no de shadcn: [`shared/interactive-box.tsx`](../../../src/shared/components/charts/shared/interactive-box.tsx) dibuja la capa que sigue al puntero, [`shared/interaction.ts`](../../../src/shared/components/charts/shared/interaction.ts) guarda las reglas y [`shared/replay.ts`](../../../src/shared/components/charts/shared/replay.ts) la animación escalonada. Si una gráfica necesita otro control, usa el de `src/shared/components/ui/`.
5. Comprueba a 360 px y a 768 px, en claro y oscuro, que no hay desbordes y que las etiquetas se leen.
6. `catalog/index.spec.ts` comprueba que cada tipo tenga variantes, ids únicos y código declarado.

Los colores salen de `--chart-1` a `--chart-8`; un dato puede traer su propio color y gana sobre el token. Las capturas de referencia viven en `temp/charts/screens/` y no se commitean.

## Mantener la galería de componentes

El catálogo vive en `ui-gallery/catalog/` y tiene dos piezas separadas:

1. **Metadatos** en `catalog/entries/<categoría>.ts`: nombre, categoría, descripción, cuándo usarlo y cuándo no, snippet, subcomponentes, anatomía, variantes, props e import. Sin JSX, para que las pruebas crucen el catálogo con `/ui/` sin ejecutar React. La anatomía es un árbol de `{ name, children }` y la ficha lo dibuja con `anatomyTree`. Las categorías que no caben en 300 líneas reparten sus fichas en `catalog/entries/<categoría>/<ficha>.ts`, con un `index.ts` que compone la lista.
2. **Vista previa** en `catalog/demos/<categoría>/<ficha>.tsx`: un archivo por ficha con la lista de demos del componente real. Monta el componente real; no hay maquetas aparte. Cada demo lleva su `code`: el código exacto que se pinta, con sus props y sus datos, sin constantes internas (`GALLERY_*`) ni ayudantes `*Demo`. Lo que comparten varias fichas de la categoría vive en `demos/<categoría>/shared.tsx`.
3. **Variantes pintadas** en el mismo archivo, en `export const <ficha>VariantDemos`: `grupo de variantes → ejemplos { label, node }`. La etiqueta nombra el valor o el estado que muestra y el nodo es el componente real con sus datos de ejemplo. Un ejemplo por valor. La galería no deja el componente abierto: el ejemplo muestra su disparador y el componente real se abre al pulsarlo, a pantalla completa y por encima de la página, como en la app. Las hojas y el drawer se abren por ruta con `useSheetParam`; las confirmaciones y los menús usan su propio estado. Los estados que solo existen mientras dura el gesto (hover, focus, copiado, un toast recién lanzado) no se simulan: siguen solo en la tabla de resumen. Si la ficha no cabe en 300 líneas, sus variantes van al lado en `demos/<categoría>/<ficha>.variants.tsx`.
4. Añade la ficha a la categoría que le corresponde por propósito. Si el componente abre una hoja o un drawer, el ejemplo se abre por ruta con `useSheetParam`.
5. Muestra sus variantes y estados principales: normal, seleccionado, deshabilitado, error y pending.
6. Las pruebas de `lib/sections.spec.ts` recorren la carpeta de cada categoría: comprueban que cada ficha del catálogo tenga su archivo de demos, que cada archivo de `/ui/` tenga su ficha, que la ruta de import exista y que cada demo declare su código. `lib/variants.spec.ts` falla si una ficha de una categoría ya cubierta no pinta algún grupo de sus variantes o repite una etiqueta. Los datos de maqueta (`catalog/demos/` y los `fixtures/`) no entran en la cobertura: son contenido que se pinta, no lógica; su forma la revisan esas pruebas y su render la app.
7. Comprueba a 360 px, en claro y oscuro, que no hay desbordes y que el texto se lee.
