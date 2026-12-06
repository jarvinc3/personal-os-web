import { ClockIcon } from "lucide-react"

import { WheelFieldDemo } from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/shared"
import { GALLERY_TIME } from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import { TimePairWheels } from "@/src/shared/components/forms/wheel-picker"
import { Button } from "@/src/shared/components/ui/button"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const wheelFieldDemos: readonly GalleryDemoItem[] = [
  {
    label: "Hora con TimePairWheels",
    code: `
const [time, setTime] = useState("09:30")

<WheelField label="Hora" valueLabel={time} icon={ClockIcon}>
  <TimePairWheels value={time} minuteStep={5} onChange={setTime} />
</WheelField>
`,
    node: <WheelFieldDemo />,
  },
]

export const wheelFieldVariantDemos: GalleryVariantGroupDemos = {
  valueLabel: [
    {
      label: "texto de la fila cerrada",
      node: (
        <WheelField label="Hora" valueLabel={GALLERY_TIME} icon={ClockIcon}>
          <TimePairWheels
            value={GALLERY_TIME}
            minuteStep={5}
            onChange={() => {}}
          />
        </WheelField>
      ),
    },
  ],
  aside: [
    {
      label: "control junto al disparador",
      node: (
        <WheelField
          label="Hora"
          valueLabel={GALLERY_TIME}
          icon={ClockIcon}
          aside={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Marcar como ahora"
            >
              <ClockIcon />
            </Button>
          }
        >
          <TimePairWheels
            value={GALLERY_TIME}
            minuteStep={5}
            onChange={() => {}}
          />
        </WheelField>
      ),
    },
  ],
}
