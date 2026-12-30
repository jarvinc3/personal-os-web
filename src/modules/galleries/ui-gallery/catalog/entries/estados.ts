import { estadosChatDocs } from "@/src/modules/galleries/ui-gallery/catalog/entries/estados-chat"
import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const estadosDocs: readonly GalleryComponentMeta[] = [
  ...estadosChatDocs,
  {
    id: "sources",
    name: "Sources",
    category: "estados",
    kind: "ui",
    description:
      "Las fuentes de una respuesta: enlaces con un disparador plegable o una fila siempre a la vista.",
    whenToUse:
      "Mostrar de dónde salió un dato, como el correo de origen de una propuesta del agente.",
    whenNotToUse:
      "Un archivo o una evidencia de correo: Attachment. Un enlace suelto dentro de una respuesta.",
    importPath: "@/src/shared/components/ai-elements/sources",
    snippet: `import {
  Source,
  Sources,
  SourcesContent,
} from "@/src/shared/components/ai-elements/sources"

<Sources defaultOpen>
  <SourcesContent>
    <Source
      href="/intelligence"
      title="Cargo en tu tarjeta"
      description="alertas@banco.test · 2 dic 2026"
    />
  </SourcesContent>
</Sources>`,
    subcomponents: ["SourcesTrigger", "SourcesContent", "Source"],
    anatomy: [
      {
        name: "Sources",
        children: [
          { name: "SourcesTrigger" },
          { name: "SourcesContent", children: [{ name: "Source" }] },
        ],
      },
    ],
    variants: [
      { name: "count", values: "una fuente, varias" },
      {
        name: "trigger",
        values: "con disparador, sin disparador y a la vista",
      },
    ],
    props: [
      {
        name: "defaultOpen",
        type: "boolean",
        description:
          "Sin disparador, `true` deja las fuentes a la vista desde el primer render.",
      },
      {
        name: "count",
        type: "number",
        description:
          "Fuentes del grupo; el disparador dice «1 fuente» o «N fuentes».",
      },
      {
        name: "title",
        type: "string",
        description: "Asunto o nombre de la fuente, en la fila del enlace.",
      },
      {
        name: "description",
        type: "string",
        description: "Segunda línea: remitente y fecha del correo.",
      },
      {
        name: "icon",
        type: "LucideIcon",
        description: "Icono de la fuente; un libro por defecto.",
      },
      {
        name: "render",
        type: "RenderProp",
        description:
          "Cambia el ancla por un `Link` para navegar dentro de la app.",
      },
      {
        name: "overlay",
        type: "ReactNode",
        description: "Pending de la navegación, dentro del enlace.",
      },
    ],
  },
  {
    id: "icon-badge",
    name: "IconBadge",
    category: "estados",
    kind: "domain",
    description:
      "Círculo con icono o contenido propio, con tono del sistema o color de entidad.",
    whenToUse:
      "La media de una fila, una card o un encabezado que no lleva marca.",
    whenNotToUse:
      "Una marca de cuenta, tarjeta o comercio: BrandLogo. Las iniciales pintadas a mano.",
    importPath: "@/src/shared/components/data-display/icon-badge",
    snippet: `import { IconBadge } from "@/src/shared/components/data-display/icon-badge"

<IconBadge icon={WalletIcon} tone="primary" />`,
    subcomponents: [],
    anatomy: [{ name: "IconBadge" }],
    variants: [
      {
        name: "tone",
        values: "primary, success, warning, info, destructive, muted",
      },
      { name: "color", values: "acento de una entidad o categoría" },
      { name: "size", values: "número en px (48 por defecto)" },
      { name: "variant", values: "soft, strong" },
    ],
    props: [
      {
        name: "icon",
        type: "LucideIcon",
        description: "Icono del círculo; se reemplaza por children.",
      },
      {
        name: "tone",
        type: "IconBadgeTone",
        description: "Color semántico del círculo.",
      },
      {
        name: "color",
        type: "string",
        description: "Acento propio; gana sobre tone.",
      },
      {
        name: "size",
        type: "number",
        description: "Diámetro en px.",
      },
      {
        name: "variant",
        type: '"soft" | "strong"',
        description:
          "Con color, strong da un fondo opaco y un borde sólido para fondos tintados.",
      },
    ],
  },
  {
    id: "empty",
    name: "Empty",
    category: "estados",
    kind: "ui",
    description:
      "Estado vacío de una colección, con icono, título, descripción y acción.",
    whenToUse: "Cero ítems de una colección o una búsqueda sin resultados.",
    whenNotToUse:
      "Un fallo de carga: ErrorState con reintento. Tampoco un párrafo muted suelto.",
    importPath: "@/src/shared/components/ui/empty",
    snippet: `import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon"><WalletIcon /></EmptyMedia>
    <EmptyTitle>Sin cuentas todavía</EmptyTitle>
    <EmptyDescription>Agrega una cuenta para empezar.</EmptyDescription>
  </EmptyHeader>
</Empty>`,
    subcomponents: [
      "EmptyHeader",
      "EmptyMedia",
      "EmptyTitle",
      "EmptyDescription",
      "EmptyContent",
    ],
    anatomy: [
      {
        name: "Empty",
        children: [
          {
            name: "EmptyHeader",
            children: [
              { name: "EmptyMedia" },
              { name: "EmptyTitle" },
              { name: "EmptyDescription" },
            ],
          },
          { name: "EmptyContent" },
        ],
      },
    ],
    variants: [
      { name: "variant (EmptyMedia)", values: "default, icon" },
      {
        name: "size",
        values: "normal, compacta con EMPTY_COMPACT_CLASS_NAME",
      },
    ],
    props: [
      {
        name: "className",
        type: "string",
        description: "Borde y padding del bloque.",
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "Composición de Header, Media, Title, Description y Content.",
      },
    ],
  },
  {
    id: "skeleton",
    name: "Skeleton",
    category: "estados",
    kind: "ui",
    description: "Bloque gris con la forma del contenido que va a llegar.",
    whenToUse:
      "Mientras llega la primera tanda de una sección cuya forma se conoce.",
    whenNotToUse:
      "Un spinner suelto en medio del contenido; el Spinner va dentro de un control.",
    importPath: "@/src/shared/components/ui/skeleton",
    snippet: `import { Skeleton } from "@/src/shared/components/ui/skeleton"

<Skeleton className="h-4 w-32" />`,
    subcomponents: [],
    anatomy: [{ name: "Skeleton" }],
    variants: [
      { name: "className", values: "alto, ancho y radio de la forma real" },
    ],
    props: [
      {
        name: "className",
        type: "string",
        description: "Forma y tamaño del hueco.",
      },
    ],
  },
  {
    id: "error-state",
    name: "ErrorState",
    category: "estados",
    kind: "domain",
    description: "Fallo de carga con mensaje y botón de reintentar.",
    whenToUse:
      "Un fallo al cargar una sección, en el mismo sitio del contenido.",
    whenNotToUse:
      "Un error de un campo (FieldError) o de una mutación (toast).",
    importPath: "@/src/shared/components/feedback/error-state",
    snippet: `import { ErrorState } from "@/src/shared/components/feedback/error-state"

<ErrorState message="El servidor no respondió." onRetry={onRetry} />`,
    subcomponents: [],
    anatomy: [{ name: "ErrorState" }],
    variants: [{ name: "states", values: "error, reintentando" }],
    props: [
      {
        name: "message",
        type: "string",
        description: "Texto del fallo.",
      },
      {
        name: "onRetry",
        type: "() => void",
        description: "Reintento de la carga.",
      },
      {
        name: "isRetrying",
        type: "boolean",
        description: "Deshabilita el botón y muestra el pending.",
      },
    ],
  },
  {
    id: "spinner",
    name: "Spinner",
    category: "estados",
    kind: "ui",
    description: "Indicador de actividad para dentro de un control existente.",
    whenToUse:
      "El botón que guarda, el Link que navega o el pie de una lista infinita.",
    whenNotToUse:
      "El hueco de una sección que ya tiene forma: ahí va su Skeleton.",
    importPath: "@/src/shared/components/ui/spinner",
    snippet: `import { Spinner } from "@/src/shared/components/ui/spinner"

<Button disabled>
  <Spinner />
  Cargando
</Button>`,
    subcomponents: [],
    anatomy: [{ name: "Spinner" }],
    variants: [{ name: "className", values: "tamaño y color del contexto" }],
    props: [
      {
        name: "className",
        type: "string",
        description: "Ajuste de tamaño cuando el control no lo impone.",
      },
    ],
  },
]
