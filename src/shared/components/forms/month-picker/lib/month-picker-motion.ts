/** Clase de entrada para el texto y el cuerpo al cambiar de periodo. */
export function monthPickerEnterAnimationClass(direction: -1 | 0 | 1): string {
  if (direction > 0) {
    return "animate-in fade-in-0 slide-in-from-right-2 duration-200 ease-out motion-reduce:animate-none"
  }
  if (direction < 0) {
    return "animate-in fade-in-0 slide-in-from-left-2 duration-200 ease-out motion-reduce:animate-none"
  }
  return ""
}
