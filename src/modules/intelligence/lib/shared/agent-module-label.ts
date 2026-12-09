/** Bloque de los datos o acciones que no pertenecen a ningún módulo. */
export const GENERAL_MODULE_LABEL = "General"

/**
 * El back guarda como módulo el primer tramo de la ruta de la vista, así que la
 * etiqueta es la de la app o la pantalla donde el agente tomó o cambió el dato.
 */
const MODULE_LABELS: Record<string, string> = {
  home: "Inicio",
  settings: "Ajustes",
  notifications: "Notificaciones",
  intelligence: "Inteligencia",
  finance: "Finanzas",
  agenda: "Agenda",
  projects: "Proyectos",
  health: "Salud",
  "keep-awake": "Keep Awake",
  help: "Ayuda",
}

export function agentModuleLabel(
  moduleSlug: string | null | undefined
): string {
  const slug = moduleSlug?.trim()

  if (!slug) {
    return GENERAL_MODULE_LABEL
  }

  return MODULE_LABELS[slug] ?? slug
}
