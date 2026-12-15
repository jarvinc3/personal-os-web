import type { ArchitectureDiagram } from "@/src/modules/architecture/types/architecture.types"

const WEB_REVISION = "9ef054e0d5f668dd3cc59e4106ebf47160e4882c"
const BACK_REVISION = "883bb1a7986167e908aa6393387bb6b0fe6a1c40"
const UPDATED_AT = "2026-12-13"

/**
 * Una sola fuente de verdad para la galería y para la ruta que sirve el HTML.
 * El `file` es siempre una ruta del repositorio bajo `.archify/`.
 */
export const ARCHITECTURE_DIAGRAMS: readonly ArchitectureDiagram[] = [
  {
    slug: "web-arquitectura-de-la-app",
    title: "La app web por dentro",
    description:
      "Shell, rutas, módulos, providers, cliente HTTP y Supabase: lo que se monta antes de la primera pantalla.",
    type: "architecture",
    group: "web",
    file: ".archify/architecture-web-arquitectura-de-la-app-20261213-220100/web-arquitectura-de-la-app.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "web-entrar-y-sesion",
    title: "Entrar y mantener la sesión",
    description:
      "Login con Supabase, callback, proxy con refresh de cookies, 401 del API y salida.",
    type: "sequence",
    group: "web",
    file: ".archify/sequence-web-entrar-y-sesion-20261213-220200/web-entrar-y-sesion.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "web-movimiento-a-saldo",
    title: "De un movimiento a tu saldo",
    description:
      "Lo que escribe la web al guardar un movimiento y cómo vuelve el saldo del instrumento a la pantalla.",
    type: "dataflow",
    group: "web",
    file: ".archify/dataflow-web-movimiento-a-saldo-20261213-220300/web-movimiento-a-saldo.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-arquitectura-del-sistema",
    title: "Qué hay detrás de una pantalla",
    description:
      "La API, sus paquetes de dominio, la base, Redis, Supabase y los servicios externos que la sostienen.",
    type: "architecture",
    group: "back",
    file: ".archify/architecture-back-arquitectura-del-sistema-20261213-221100/back-arquitectura-del-sistema.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-arbol-del-monorepo",
    title: "Cómo se descompone el backend",
    description:
      "La app Nest, los paquetes de dominio y lo que cada uno posee.",
    type: "tree",
    group: "back",
    file: ".archify/tree-back-arbol-del-monorepo-20261213-221200/back-arbol-del-monorepo.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-resumen-semanal-peticion",
    title: "Una petición del resumen semanal",
    description:
      "Del botón de la web a la respuesta con totales y categorías, con lo que consulta cada paso.",
    type: "sequence",
    group: "back",
    file: ".archify/sequence-back-resumen-semanal-peticion-20261213-221300/back-resumen-semanal-peticion.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-ingesta-de-correo",
    title: "De un correo del banco a la pantalla",
    description:
      "Ingesta, clasificación con IA, evidencia y lo que termina en la revisión del usuario.",
    type: "dataflow",
    group: "back",
    file: ".archify/dataflow-back-ingesta-de-correo-20261213-221400/back-ingesta-de-correo.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-sync-del-correo",
    title: "Qué hace el sync de correo en cada corrida",
    description:
      "El guard de la conexión, la ventana de mensajes, el filtro de bancos y el estado que deja.",
    type: "workflow",
    group: "back",
    file: ".archify/workflow-back-sync-del-correo-20261213-221500/back-sync-del-correo.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-estado-de-cuenta",
    title: "Cómo cambia el estado de cuenta de una tarjeta",
    description:
      "Del estado importado a abierto, cerrado y pagado, con lo que dispara cada salto.",
    type: "lifecycle",
    group: "back",
    file: ".archify/lifecycle-back-estado-de-cuenta-20261213-221600/back-estado-de-cuenta.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-erd-finanzas",
    title: "Las tablas del dinero",
    description:
      "Las tablas de Finanzas en Prisma: columnas, tipos y claves de cada una, agrupadas por dominio.",
    type: "erd",
    group: "back",
    file: ".archify/erd-back-erd-finanzas-20261213-221700/back-erd-finanzas.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-ledger-contratos",
    title: "Los contratos que escriben un movimiento",
    description:
      "Los tipos del ledger: qué recibe un movimiento, qué devuelve el diario y quién aplica el saldo.",
    type: "class",
    group: "back",
    file: ".archify/class-back-ledger-contratos-20261213-221800/back-ledger-contratos.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-resumen-semanal-tiempos",
    title: "Dónde se va el tiempo del resumen semanal",
    description:
      "Las etapas de la petición sobre un mismo eje. Duraciones ilustrativas, no medidas.",
    type: "waterfall",
    group: "back",
    file: ".archify/waterfall-back-resumen-semanal-tiempos-20261213-221900/back-resumen-semanal-tiempos.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-historial-de-releases",
    title: "Cómo creció el backend",
    description:
      "Los hitos de versión del repositorio hasta la versión actual de develop.",
    type: "timeline",
    group: "back",
    file: ".archify/timeline-back-historial-de-releases-20261213-222000/back-historial-de-releases.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-ciclo-de-una-peticion",
    title: "El viaje de una petición HTTP",
    description:
      "Guard de sesión y roles, interceptor, controller, servicio, Prisma y el envelope de respuesta.",
    type: "sequence",
    group: "back",
    file: ".archify/sequence-back-ciclo-de-una-peticion-20261213-222100/back-ciclo-de-una-peticion.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-despliegue-y-entornos",
    title: "Dónde corre cada cosa",
    description:
      "CI, preview y develop en Vercel, la API en Railway, Supabase y las migraciones.",
    type: "architecture",
    group: "back",
    file: ".archify/architecture-back-despliegue-y-entornos-20261213-222200/back-despliegue-y-entornos.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "back-correo-a-propuesta",
    title: "De un correo a una propuesta de producto",
    description:
      "Clasificación, evidencia, conocimiento y la propuesta que el usuario aprueba o descarta.",
    type: "workflow",
    group: "back",
    file: ".archify/workflow-back-correo-a-propuesta-20261213-222300/back-correo-a-propuesta.html",
    sourceRepo: "personal-os-back",
    sourceRevision: BACK_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "finanzas-atlas",
    title: "El módulo de Finanzas completo",
    description:
      "Shell, cuatro secciones, todas las rutas, los sheets por dominio y la capa de API.",
    type: "architecture",
    group: "finance",
    file: ".archify/architecture-finanzas-atlas-20261213-223100/finanzas-atlas.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: "2026-12-15",
  },
  {
    slug: "finanzas-inicio",
    title: "Inicio, resumen y estadísticas",
    description:
      "La portada de Finanzas, el resumen semanal, la vista general y las estadísticas.",
    type: "workflow",
    group: "finance",
    file: ".archify/workflow-finanzas-inicio-20261213-223200/finanzas-inicio.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "finanzas-movimientos",
    title: "Movimientos: cada vista y cada formulario",
    description:
      "Lista, detalle, alta, edición, transferencias, importaciones y conciliación.",
    type: "workflow",
    group: "finance",
    file: ".archify/workflow-finanzas-movimientos-20261213-223300/finanzas-movimientos.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "finanzas-productos",
    title: "Productos y catálogos: cada vista y cada formulario",
    description:
      "Productos, patrimonio, instituciones, cuentas, tarjetas, estados de cuenta, propuestas, comercios, categorías y papelera.",
    type: "workflow",
    group: "finance",
    file: ".archify/workflow-finanzas-productos-20261213-223400/finanzas-productos.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "finanzas-planificacion",
    title: "Planificación: presupuestos, metas, cobros y préstamos",
    description:
      "Las cuatro pestañas, sus sheets, los diálogos de confirmación y el enlace público de un cobro.",
    type: "workflow",
    group: "finance",
    file: ".archify/workflow-finanzas-planificacion-20261213-223500/finanzas-planificacion.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
  {
    slug: "finanzas-suscripciones",
    title: "Suscripciones: calendario, día y detalle",
    description:
      "La cabecera por mes, el calendario mensual, la hoja del día, los próximos cobros, el detalle y sus acciones de pausa, cobro y cancelación.",
    type: "workflow",
    group: "finance",
    file: ".archify/workflow-finanzas-suscripciones-20261213-223600/finanzas-suscripciones.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: "2026-12-15",
  },
  {
    slug: "finanzas-ajustes",
    title: "Los ajustes de Finanzas",
    description:
      "Ajustes del módulo, tipos de cambio, moneda principal y las hojas de cada preferencia.",
    type: "workflow",
    group: "finance",
    file: ".archify/workflow-finanzas-ajustes-20261213-223700/finanzas-ajustes.html",
    sourceRepo: "personal-os-web",
    sourceRevision: WEB_REVISION,
    updatedAt: UPDATED_AT,
  },
]
