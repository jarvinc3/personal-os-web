import { z } from "zod"

import {
  PASSWORD_MIN_LENGTH,
  passwordPolicySchema,
} from "@/src/modules/auth/lib/password-policy"

export const registerFormSchema = z
  .object({
    fullName: z.string().trim().min(2, "Ingresa tu nombre completo"),
    email: z.string().trim().email("Ingresa un email válido"),
    password: passwordPolicySchema,
    confirmPassword: z
      .string()
      .min(PASSWORD_MIN_LENGTH, "Confirma tu contraseña"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  })

export type RegisterFormValues = z.infer<typeof registerFormSchema>
