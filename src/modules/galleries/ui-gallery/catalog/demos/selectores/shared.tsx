import { useState } from "react"
import { ClockIcon } from "lucide-react"

import { GALLERY_TIME } from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import { TimePairWheels } from "@/src/shared/components/forms/wheel-picker"

export function WheelFieldDemo() {
  const [time, setTime] = useState(GALLERY_TIME)

  return (
    <WheelField label="Hora" valueLabel={time} icon={ClockIcon}>
      <TimePairWheels value={time} minuteStep={5} onChange={setTime} />
    </WheelField>
  )
}
