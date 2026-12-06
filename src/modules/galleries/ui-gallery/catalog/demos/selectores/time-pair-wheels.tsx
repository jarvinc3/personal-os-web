import { WheelFieldDemo } from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/shared"
import { GALLERY_TIME } from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { TimePairWheels } from "@/src/shared/components/forms/wheel-picker"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const timePairWheelsDemos: readonly GalleryDemoItem[] = [
  {
    label: "Hora con pasos de 5 minutos",
    code: `
const [time, setTime] = useState("09:30")

<WheelField label="Hora" valueLabel={time} icon={ClockIcon}>
  <TimePairWheels value={time} minuteStep={5} onChange={setTime} />
</WheelField>
`,
    node: <WheelFieldDemo />,
  },
]

export const timePairWheelsVariantDemos: GalleryVariantGroupDemos = {
  minuteStep: [
    {
      label: "1",
      node: (
        <TimePairWheels
          value={GALLERY_TIME}
          minuteStep={1}
          onChange={() => {}}
        />
      ),
    },
    {
      label: "5",
      node: (
        <TimePairWheels
          value={GALLERY_TIME}
          minuteStep={5}
          onChange={() => {}}
        />
      ),
    },
    {
      label: "10",
      node: (
        <TimePairWheels
          value={GALLERY_TIME}
          minuteStep={10}
          onChange={() => {}}
        />
      ),
    },
  ],
  value: [
    {
      label: "09:30",
      node: <TimePairWheels value="09:30" minuteStep={5} onChange={() => {}} />,
    },
    {
      label: "21:05",
      node: <TimePairWheels value="21:05" minuteStep={5} onChange={() => {}} />,
    },
  ],
}
