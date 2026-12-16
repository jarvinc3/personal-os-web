import type { HelpTerm } from "@/src/modules/help/types/help.types"

export const GENERAL_TERMS: readonly HelpTerm[] = [
  {
    slug: "app",
    term: "App",
    category: "general",
    definition:
      "Cada área de Personal OS que activas y usas: Finanzas, Agenda, Salud y Proyectos. Se encienden y apagan por separado en Ajustes → Apps; una app apagada no aparece en el menú.",
    aliases: ["aplicación", "módulo"],
  },
  {
    slug: "horario-silencioso",
    term: "Horario silencioso",
    category: "general",
    definition:
      "La franja en la que se callan las notificaciones push y por correo. Las notificaciones dentro de la app siguen llegando; fuera del horario se aplican los canales globales.",
    aliases: ["quiet hours"],
    related: ["canales-de-notificacion"],
  },
  {
    slug: "canales-de-notificacion",
    term: "Canales de notificación",
    category: "general",
    definition:
      "Las vías por las que Personal OS te avisa: push, email y dentro de la app. Cada una se activa por separado en Ajustes → Notificaciones.",
    related: ["horario-silencioso"],
  },
]
