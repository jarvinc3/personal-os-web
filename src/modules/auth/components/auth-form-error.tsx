"use client"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { AlertCircleIcon } from "lucide-react"

type AuthFormErrorProps = {
  title: string
  message: string
}

export function AuthFormError({ title, message }: AuthFormErrorProps) {
  return (
    <Alert variant="destructive" className="mt-4">
      <AlertCircleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
