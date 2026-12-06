import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const sidebarDoc: GalleryComponentMeta = {
  id: "sidebar",
  name: "Sidebar",
  category: "overlays",
  kind: "ui",
  description:
    "Navegación lateral con grupos, menús, rails y su versión móvil en Drawer.",
  whenToUse: "El chrome de navegación del shell autenticado.",
  whenNotToUse:
    "Una lista de acciones dentro de una card: DropdownMenu o una lista de Item.",
  importPath: "@/src/shared/components/ui/sidebar",
  snippet: `import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/src/shared/components/ui/sidebar"

<SidebarProvider>
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton isActive><HomeIcon /><span>Inicio</span></SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</SidebarProvider>`,
  subcomponents: [
    "SidebarProvider",
    "Sidebar",
    "SidebarHeader",
    "SidebarContent",
    "SidebarFooter",
    "SidebarGroup",
    "SidebarGroupLabel",
    "SidebarMenu",
    "SidebarMenuItem",
    "SidebarMenuButton",
    "SidebarMenuAction",
    "SidebarMenuBadge",
    "SidebarMenuSkeleton",
    "SidebarMenuSub",
    "SidebarTrigger",
    "SidebarRail",
    "SidebarInset",
    "SidebarSeparator",
  ],
  anatomy: [
    {
      name: "SidebarProvider",
      children: [
        {
          name: "Sidebar",
          children: [
            { name: "SidebarHeader" },
            {
              name: "SidebarContent",
              children: [
                { name: "SidebarGroup", children: [{ name: "SidebarMenu" }] },
              ],
            },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "collapsible", values: "offcanvas, icon, none" },
    { name: "variant", values: "sidebar, floating, inset" },
    { name: "mobile", values: "Drawer lateral" },
    { name: "variant (MenuButton)", values: "default, outline" },
    { name: "size (MenuButton)", values: "default, sm, lg" },
  ],
  props: [
    {
      name: "collapsible",
      type: '"offcanvas" | "icon" | "none"',
      description: "Cómo se repliega en escritorio.",
    },
    {
      name: "variant",
      type: '"sidebar" | "floating" | "inset"',
      description: "Aspecto del panel.",
    },
    {
      name: "isActive (MenuButton)",
      type: "boolean",
      description: "Marca la ruta activa.",
    },
    {
      name: "variant (SidebarMenuButton)",
      type: '"default" | "outline"',
      description: "Aspecto del botón de cada entrada del menú.",
    },
    {
      name: "size (SidebarMenuButton)",
      type: '"default" | "sm" | "lg"',
      description: "Alto del botón de cada entrada del menú.",
    },
  ],
}
