import { z } from "zod"

export const createMerchantSchema = z.object({
  name: z.string().trim().min(2, "merchant_validation_name_min"),
  phone: z
    .string()
    .trim()
    .min(10, "merchant_validation_phone_invalid")
    .regex(/^[+0-9\s-]{10,16}$/, "merchant_validation_phone_invalid"),
  email: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "merchant_validation_email_invalid"
    ),
  password: z.string().min(6, "merchant_validation_password_min"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  address: z.string().trim(),
  clinicName: z.string().trim().min(2, "merchant_validation_clinic_name_min"),
  clinicAddress: z
    .string()
    .trim()
    .min(3, "merchant_validation_clinic_address_min"),
  licenseNumber: z.string().trim(),
  subdomain: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[a-z0-9-]+$/i.test(val),
      "merchant_validation_subdomain_invalid"
    ),
  customDomain: z.string().trim(),
  numberOfBeds: z.number().min(0, "merchant_validation_beds_min"),
  servicesOfferedText: z.string().trim(),
  status: z.enum(["ACTIVE", "INACTIVE", "BANNED"]),
  subscriptionPackage: z.string().trim(),
  subscriptionStatus: z.enum(["DEMO", "ACTIVE", "EXPIRED", "PENDING"]),
  billingCycle: z.enum(["demo", "monthly", "half_yearly", "yearly"]),
})

export type CreateMerchantFormValues = z.infer<typeof createMerchantSchema>

export const editMerchantSchema = z.object({
  name: z.string().trim().min(2, "merchant_validation_name_min"),
  phone: z
    .string()
    .trim()
    .min(10, "merchant_validation_phone_invalid")
    .regex(/^[+0-9\s-]{10,16}$/, "merchant_validation_phone_invalid"),
  email: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "merchant_validation_email_invalid"
    ),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  address: z.string().trim(),
  note: z.string().trim(),
  clinicName: z.string().trim().min(2, "merchant_validation_clinic_name_min"),
  clinicAddress: z
    .string()
    .trim()
    .min(3, "merchant_validation_clinic_address_min"),
  licenseNumber: z.string().trim(),
  subdomain: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[a-z0-9-]+$/i.test(val),
      "merchant_validation_subdomain_invalid"
    ),
  customDomain: z.string().trim(),
  numberOfBeds: z.number().min(0, "merchant_validation_beds_min"),
  servicesOfferedText: z.string().trim(),
  status: z.enum(["ACTIVE", "INACTIVE", "BANNED"]),
})

export type EditMerchantFormValues = z.infer<typeof editMerchantSchema>

export const assignSubscriptionSchema = z.object({
  subscriptionPackage: z.string().trim(),
  subscriptionStatus: z.enum(["DEMO", "ACTIVE", "EXPIRED", "PENDING"]),
  billingCycle: z.enum(["demo", "monthly", "half_yearly", "yearly", "custom"]),
  subscriptionStartDate: z.string().trim(),
  subscriptionEndDate: z.string().trim(),
})

export type AssignSubscriptionFormValues = z.infer<
  typeof assignSubscriptionSchema
>

export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "merchant_validation_password_min"),
    confirmPassword: z.string().min(6, "merchant_validation_password_min"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "merchant_validation_password_mismatch",
  })

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

export const clinicBranchSchema = z.object({
  name: z.string().trim().min(2, "merchant_validation_branch_name_min"),
  address: z.string().trim(),
  contactNumber: z.string().trim(),
  isMainBranch: z.boolean(),
  active: z.boolean(),
})

export type ClinicBranchFormValues = z.infer<typeof clinicBranchSchema>
