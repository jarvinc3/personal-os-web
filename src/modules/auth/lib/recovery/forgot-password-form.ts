import { z } from "zod"

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Ingresa un email válido"),
})

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
