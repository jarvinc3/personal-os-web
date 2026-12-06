import {
  HomeIcon,
  LandmarkIcon,
  PanelLeftIcon,
  SettingsIcon,
} from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button } from "@/src/shared/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/src/shared/components/ui/sidebar"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

type SidebarMenuButtonVariant = "default" | "outline"

type SidebarMenuButtonSize = "default" | "sm" | "lg"

function SidebarMenuSample({
  buttonVariant,
  buttonSize,
}: {
  buttonVariant?: SidebarMenuButtonVariant
  buttonSize?: SidebarMenuButtonSize
}) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton variant={buttonVariant} size={buttonSize} isActive>
          <HomeIcon />
          <span>Inicio</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton variant={buttonVariant} size={buttonSize}>
          <LandmarkIcon />
          <span>Finanzas</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton variant={buttonVariant} size={buttonSize}>
          <SettingsIcon />
          <span>Ajustes</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function MobileSidebarTrigger() {
  const { isMobile, setOpenMobile } = useSidebar()

  if (!isMobile) {
    return (
      <p className="text-xs text-muted-foreground">
        El drawer lateral se abre en pantallas angostas.
      </p>
    )
  }

  return (
    <Button variant="outline" onClick={() => setOpenMobile(true)}>
      <PanelLeftIcon />
      Abrir menú lateral
    </Button>
  )
}

type SidebarExampleProps = {
  collapsible?: "offcanvas" | "icon" | "none"
  variant?: "sidebar" | "floating" | "inset"
  buttonVariant?: SidebarMenuButtonVariant
  buttonSize?: SidebarMenuButtonSize
  open?: boolean
  mobile?: boolean
}

function SidebarExample({
  collapsible = "offcanvas",
  variant = "floating",
  buttonVariant,
  buttonSize,
  open = true,
  mobile = false,
}: SidebarExampleProps) {
  return (
    <div className="gallery-sidebar-embed relative flex h-96 w-full max-w-sm overflow-hidden rounded-xl border border-border/70 bg-background">
      <SidebarProvider defaultOpen={open} className="h-full min-h-0 w-full">
        <div className={mobile ? "md:hidden" : undefined}>
          <Sidebar collapsible={collapsible} variant={variant}>
            <SidebarContent>
              <SidebarMenuSample
                buttonVariant={buttonVariant}
                buttonSize={buttonSize}
              />
            </SidebarContent>
          </Sidebar>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-border/70 px-2 py-1.5">
            <SidebarTrigger />
            <span className="text-xs text-muted-foreground">Vista</span>
          </div>
          <div className="flex-1 p-3 text-xs text-muted-foreground">
            {mobile ? (
              <MobileSidebarTrigger />
            ) : (
              <p>El contenido de la vista va aquí.</p>
            )}
          </div>
        </div>
      </SidebarProvider>
    </div>
  )
}

export const sidebarDemos: readonly GalleryDemoItem[] = [
  {
    label: "Menú con un ítem activo",
    code: `
<SidebarProvider className="min-h-0 w-full">
  <div className="flex w-full max-w-64 flex-col gap-2 rounded-2xl border border-border bg-sidebar p-2">
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton isActive>
          <HomeIcon />
          <span>Inicio</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton onClick={() => simulatedTap("Finanzas")}>
          <LandmarkIcon />
          <span>Finanzas</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton onClick={() => simulatedTap("Ajustes")}>
          <SettingsIcon />
          <span>Ajustes</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </div>
</SidebarProvider>
`,
    node: (
      <SidebarProvider className="min-h-0 w-full">
        <div className="flex w-full max-w-64 flex-col gap-2 rounded-2xl border border-border bg-sidebar p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <HomeIcon />
                <span>Inicio</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => simulatedTap("Finanzas")}>
                <LandmarkIcon />
                <span>Finanzas</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => simulatedTap("Ajustes")}>
                <SettingsIcon />
                <span>Ajustes</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarProvider>
    ),
  },
]

export const sidebarVariantDemos: GalleryVariantGroupDemos = {
  collapsible: [
    {
      label: "offcanvas",
      node: <SidebarExample collapsible="offcanvas" open={false} />,
    },
    {
      label: "icon",
      node: <SidebarExample collapsible="icon" open={false} />,
    },
    {
      label: "none",
      node: <SidebarExample collapsible="none" open={false} />,
    },
  ],
  variant: [
    { label: "sidebar", node: <SidebarExample variant="sidebar" /> },
    { label: "floating", node: <SidebarExample variant="floating" /> },
    { label: "inset", node: <SidebarExample variant="inset" /> },
  ],
  mobile: [
    {
      label: "Drawer lateral",
      node: <SidebarExample collapsible="offcanvas" mobile />,
    },
  ],
  "variant (MenuButton)": [
    { label: "default", node: <SidebarExample buttonVariant="default" /> },
    { label: "outline", node: <SidebarExample buttonVariant="outline" /> },
  ],
  "size (MenuButton)": [
    { label: "default", node: <SidebarExample buttonSize="default" /> },
    { label: "sm", node: <SidebarExample buttonSize="sm" /> },
    { label: "lg", node: <SidebarExample buttonSize="lg" /> },
  ],
}
