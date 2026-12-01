import { z } from "zod"
import { Gender } from "@/enums/gender.enums"
import { UserStatus } from "@/enums/status.enum"

export const createAccountSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(6, "Phone number is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  gender: z.nativeEnum(Gender),
  address: z.string().optional().or(z.literal("")),
  status: z.enum([UserStatus.ACTIVE, UserStatus.INACTIVE, UserStatus.BANNED]),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const editAccountSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(6, "Phone number is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  gender: z.nativeEnum(Gender),
  address: z.string().optional().or(z.literal("")),
  status: z.enum([UserStatus.ACTIVE, UserStatus.INACTIVE, UserStatus.BANNED]),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
})

export type AccountFormValues = {
  name: string
  phone: string
  email?: string
  gender: Gender
  address?: string
  status: UserStatus.ACTIVE | UserStatus.INACTIVE | UserStatus.BANNED
  password?: string
}

export const DEFAULT_ACCOUNT_FORM_VALUES: AccountFormValues = {
  name: "",
  phone: "",
  email: "",
  gender: Gender.MALE,
  address: "",
  status: UserStatus.ACTIVE,
  password: "",
}
