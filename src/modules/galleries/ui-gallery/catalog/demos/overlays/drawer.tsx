import { LayersIcon, PanelBottomIcon, SaveIcon, XIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/src/shared/components/ui/drawer"
import { useIsMobile } from "@/src/shared/hooks/use-mobile"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const SHEET_PARAM = "ejemplo"

const DRAWER_SHEET_ID = "drawer"

const NESTED_PICKER_NONE = "none"

const NESTED_PICKER_OPEN = "anidado"

type NestedPicker = typeof NESTED_PICKER_NONE | typeof NESTED_PICKER_OPEN

function DrawerDemo() {
  const { open, sheetId, setOpen } = useSheetParam(SHEET_PARAM)
  const drawerOpen = open && sheetId === DRAWER_SHEET_ID

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true, DRAWER_SHEET_ID)}>
        <PanelBottomIcon />
        Abrir hoja
      </Button>
      <Drawer open={drawerOpen} onOpenChange={(next) => setOpen(next)}>
        <DrawerContent>
          <SheetHeader
            title="Editar comercio"
            description="Los cambios se guardan al confirmar."
          />
          <SheetBody>
            <p className="text-sm text-muted-foreground">
              La cabecera vive en SheetHeader y el cuerpo desplazable en
              SheetBody. El pie repite las acciones de la hoja.
            </p>
          </SheetBody>
          <DrawerFooter className={SHEET_FOOTER_CLASS}>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
            >
              <XIcon aria-hidden="true" />
              Cancelar
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={() => simulatedTap("Guardar comercio")}
            >
              <SaveIcon aria-hidden="true" />
              Guardar
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

type DrawerExampleProps = {
  id: string
  swipeDirection?: "down" | "up" | "left" | "right"
  showSwipeHandle?: boolean
  snapPoints?: (number | string)[]
  modal?: boolean
  disablePointerDismissal?: boolean
}

function DrawerExample({
  id,
  swipeDirection,
  showSwipeHandle = false,
  snapPoints,
  modal = true,
  disablePointerDismissal = false,
}: DrawerExampleProps) {
  const { open, sheetId, setOpen } = useSheetParam(SHEET_PARAM)
  const directionDescription = swipeDirection
    ? `Se abre hacia ${swipeDirection}.`
    : "Se abre desde el borde que toca: derecha en escritorio y abajo en móvil."
  const description = modal
    ? directionDescription
    : "No bloquea la página: el fondo sigue interactivo."

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true, id)}>
        <PanelBottomIcon />
        Abrir drawer
      </Button>
      <Drawer
        open={open && sheetId === id}
        swipeDirection={swipeDirection}
        showSwipeHandle={showSwipeHandle}
        snapPoints={snapPoints}
        modal={modal}
        disablePointerDismissal={disablePointerDismissal}
        onOpenChange={(next) => setOpen(next)}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer de ejemplo</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-4 text-sm text-muted-foreground">
            El contenido del panel vive aquí.
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>
              Cerrar
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

function NestedDrawerExample({ id }: { id: string }) {
  const { open, sheetId, setOpen } = useSheetParam(SHEET_PARAM)
  const { picker, openPicker, closeHandlerFor } =
    usePicker<NestedPicker>(NESTED_PICKER_NONE)
  const isMobile = useIsMobile()

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true, id)}>
        <PanelBottomIcon />
        Abrir drawer
      </Button>
      <Drawer
        open={open && sheetId === id}
        showSwipeHandle={isMobile}
        onOpenChange={(next) => setOpen(next)}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer principal</DrawerTitle>
            <DrawerDescription>
              Abre otro drawer encima: el primero queda montado detrás.
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-4 text-sm text-muted-foreground">
            Los drawers se apilan en el orden en que se abren.
          </div>
          <DrawerFooter>
            <Drawer
              open={picker === NESTED_PICKER_OPEN}
              onOpenChange={closeHandlerFor(NESTED_PICKER_OPEN)}
            >
              <DrawerTrigger
                render={<Button variant="outline" />}
                onClick={() => openPicker(NESTED_PICKER_OPEN)}
              >
                <LayersIcon />
                Abrir drawer anidado
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Drawer anidado</DrawerTitle>
                  <DrawerDescription>
                    Se cierra solo; el drawer principal sigue abierto.
                  </DrawerDescription>
                </DrawerHeader>
                <div className="px-4 pb-4 text-sm text-muted-foreground">
                  El panel de abajo asoma como una pila.
                </div>
                <DrawerFooter>
                  <DrawerClose render={<Button variant="outline" />}>
                    Cerrar
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
            <DrawerClose render={<Button variant="outline" />}>
              Cerrar
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

export const drawerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Hoja de producto por ruta",
    code: `
const { open, sheetId, setOpen } = useSheetParam("ejemplo")
const drawerOpen = open && sheetId === "drawer"

<>
  <Button variant="outline" onClick={() => setOpen(true, "drawer")}>
    <PanelBottomIcon />
    Abrir hoja
  </Button>
  <Drawer open={drawerOpen} onOpenChange={(next) => setOpen(next)}>
    <DrawerContent>
      <SheetHeader
        title="Editar comercio"
        description="Los cambios se guardan al confirmar."
      />
      <SheetBody>
        <p className="text-sm text-muted-foreground">
          La cabecera vive en SheetHeader y el cuerpo desplazable en SheetBody.
        </p>
      </SheetBody>
      <DrawerFooter className={SHEET_FOOTER_CLASS}>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => setOpen(false)}
        >
          <XIcon aria-hidden="true" />
          Cancelar
        </Button>
        <Button type="button" className="flex-1" onClick={onSave}>
          <SaveIcon aria-hidden="true" />
          Guardar
        </Button>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</>
`,
    node: <DrawerDemo />,
  },
]

export const drawerVariantDemos: GalleryVariantGroupDemos = {
  swipeDirection: [
    {
      label: "down",
      node: <DrawerExample id="drawer-abajo" swipeDirection="down" />,
    },
    {
      label: "up",
      node: <DrawerExample id="drawer-arriba" swipeDirection="up" />,
    },
    {
      label: "left",
      node: <DrawerExample id="drawer-izquierda" swipeDirection="left" />,
    },
    {
      label: "right",
      node: <DrawerExample id="drawer-derecha" swipeDirection="right" />,
    },
  ],
  modal: [
    { label: "true", node: <DrawerExample id="drawer-modal" /> },
    {
      label: "false",
      node: (
        <DrawerExample
          id="drawer-sin-modal"
          modal={false}
          disablePointerDismissal
        />
      ),
    },
  ],
  anidado: [
    {
      label: "un drawer sobre otro",
      node: <NestedDrawerExample id="drawer-anidado" />,
    },
  ],
  "showSwipeHandle / snapPoints": [
    {
      label: "con tirador",
      node: <DrawerExample id="drawer-tirador" showSwipeHandle />,
    },
    {
      label: "con puntos de anclaje y tirador",
      node: (
        <DrawerExample
          id="drawer-anclaje"
          swipeDirection="down"
          snapPoints={[0.5, 1]}
          showSwipeHandle
        />
      ),
    },
  ],
}
