import React, { useEffect } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@repo/ui/field"
import { Input } from "@repo/ui/input"
import { Textarea } from "@repo/ui/textarea"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/select"
import { Button } from "@repo/ui/button"
import { Spinner } from "@repo/ui/spinner"
import { Alert, AlertDescription } from "@repo/ui/alert"
import { Separator } from "@repo/ui/separator"
import {
  useCreateMerchantMutation,
  useUpdateMerchantMutation,
  type MerchantRecord,
} from "@/lib/store/api/services/merchant.service"
import { useGetAllSubscriptionPlansQuery } from "@/lib/store/api/services/subscription.service"
import {
  createMerchantSchema,
  editMerchantSchema,
  type CreateMerchantFormValues,
  type EditMerchantFormValues,
} from "./merchant-schemas"

interface MerchantFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: MerchantRecord | null
}

const NONE_PLAN_VALUE = "__NONE__"

const CREATE_DEFAULTS: CreateMerchantFormValues = {
  name: "",
  phone: "",
  email: "",
  password: "",
  gender: "MALE",
  address: "",
  clinicName: "",
  clinicAddress: "",
  licenseNumber: "",
  subdomain: "",
  customDomain: "",
  numberOfBeds: 0,
  servicesOfferedText: "",
  status: "ACTIVE",
  subscriptionPackage: NONE_PLAN_VALUE,
  subscriptionStatus: "DEMO",
  billingCycle: "demo",
}

function getEditDefaults(merchant: MerchantRecord): EditMerchantFormValues {
  const phone = merchant.mobile || merchant.phone || merchant.user?.phone || ""
  const email = merchant.email || merchant.user?.email || ""
  return {
    name: merchant.name || "",
    phone,
    email,
    gender:
      merchant.gender === "FEMALE" || merchant.gender === "OTHER"
        ? merchant.gender
        : "MALE",
    address: merchant.address || "",
    note: merchant.note || "",
    clinicName: merchant.clinicName || "",
    clinicAddress: merchant.clinicAddress || "",
    licenseNumber: merchant.licenseNumber || "",
    subdomain: merchant.subdomain || "",
    customDomain: merchant.customDomain || "",
    numberOfBeds: Number(merchant.numberOfBeds || 0),
    servicesOfferedText: Array.isArray(merchant.servicesOffered)
      ? merchant.servicesOffered.join(", ")
      : "",
    status:
      merchant.status === "INACTIVE" || merchant.status === "BANNED"
        ? merchant.status
        : "ACTIVE",
  }
}

export const MerchantFormDialog: React.FC<MerchantFormDialogProps> = ({
  open,
  onOpenChange,
  merchant,
}) => {
  const { t } = useTranslation()
  const isEditing = Boolean(merchant)

  const { data: plansData = [] } = useGetAllSubscriptionPlansQuery()
  const plans = Array.isArray(plansData)
    ? plansData
    : (plansData as any)?.data || []

  const [createMerchant, { isLoading: isCreating }] =
    useCreateMerchantMutation()
  const [updateMerchant, { isLoading: isUpdating }] =
    useUpdateMerchantMutation()

  const isSubmitting = isCreating || isUpdating

  const createForm = useForm<CreateMerchantFormValues>({
    resolver: zodResolver(createMerchantSchema),
    defaultValues: CREATE_DEFAULTS,
  })

  const editForm = useForm<EditMerchantFormValues>({
    resolver: zodResolver(editMerchantSchema),
    defaultValues: merchant ? getEditDefaults(merchant) : getEditDefaults({} as MerchantRecord),
  })

  useEffect(() => {
    if (!open) return
    if (merchant) {
      editForm.reset(getEditDefaults(merchant))
    } else {
      createForm.reset(CREATE_DEFAULTS)
    }
  }, [open, merchant, createForm, editForm])

  const createSubdomain = useWatch({
    control: createForm.control,
    name: "subdomain",
  })

  const editSubdomain = useWatch({
    control: editForm.control,
    name: "subdomain",
  })

  const previewSubdomain = (isEditing ? editSubdomain : createSubdomain)
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")

  const genderLabel = (val?: string) =>
    val === "FEMALE" ? t("female") : val === "OTHER" ? t("other") : t("male")

  const statusLabel = (val?: string) =>
    val === "INACTIVE"
      ? t("inactive")
      : val === "BANNED"
        ? t("banned")
        : t("active")

  const subStatusLabel = (val?: string) =>
    val === "ACTIVE"
      ? t("active")
      : val === "PENDING"
        ? t("pending")
        : val === "EXPIRED"
          ? t("expired")
          : t("demo")

  const cycleLabel = (val?: string) =>
    val === "monthly"
      ? t("cycle_monthly")
      : val === "half_yearly"
        ? t("cycle_half_yearly")
        : val === "yearly"
          ? t("cycle_yearly")
          : t("cycle_demo")

  const planLabel = (val?: string) => {
    if (!val || val === NONE_PLAN_VALUE) return t("no_plan_demo")
    const found = plans.find((p: any) => p._id === val)
    return found ? `${found.planName} (৳${found.monthlyPrice})` : t("select_plan")
  }

  const parseServices = (raw: string) =>
    raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)

  const handleCreateSubmit = async (values: CreateMerchantFormValues) => {
    try {
      const cleanSubdomain = values.subdomain
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")
      const hasPlan =
        values.subscriptionPackage &&
        values.subscriptionPackage !== NONE_PLAN_VALUE

      await createMerchant({
        name: values.name,
        phone: values.phone,
        email: values.email || undefined,
        password: values.password,
        gender: values.gender,
        address: values.address || undefined,
        clinicName: values.clinicName,
        clinicAddress: values.clinicAddress,
        licenseNumber: values.licenseNumber || undefined,
        subdomain: cleanSubdomain || undefined,
        domain: cleanSubdomain ? `${cleanSubdomain}.localhost` : undefined,
        customDomain: values.customDomain || undefined,
        numberOfBeds: Number(values.numberOfBeds) || 0,
        servicesOffered: parseServices(values.servicesOfferedText),
        status: values.status,
        subscriptionPackage: hasPlan ? values.subscriptionPackage : undefined,
        subscriptionStatus: values.subscriptionStatus,
        billingCycle: values.billingCycle,
      }).unwrap()

      toast.success(t("merchant_created_success"))
      onOpenChange(false)
    } catch (err: any) {
      const message =
        err?.data?.message || err?.message || t("merchant_create_failed")
      createForm.setError("root.serverError", { message })
      toast.error(message)
    }
  }

  const handleEditSubmit = async (values: EditMerchantFormValues) => {
    if (!merchant) return
    try {
      const cleanSubdomain = values.subdomain
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")

      await updateMerchant({
        id: merchant._id,
        data: {
          name: values.name,
          phone: values.phone,
          email: values.email,
          gender: values.gender,
          address: values.address,
          note: values.note,
          clinicName: values.clinicName,
          clinicAddress: values.clinicAddress,
          licenseNumber: values.licenseNumber,
          subdomain: cleanSubdomain,
          domain: cleanSubdomain ? `${cleanSubdomain}.localhost` : "",
          customDomain: values.customDomain,
          numberOfBeds: Number(values.numberOfBeds) || 0,
          servicesOffered: parseServices(values.servicesOfferedText),
          status: values.status,
        },
      }).unwrap()

      toast.success(t("merchant_updated_success"))
      onOpenChange(false)
    } catch (err: any) {
      const message =
        err?.data?.message || err?.message || t("merchant_update_failed")
      editForm.setError("root.serverError", { message })
      toast.error(message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t("edit_merchant_title") : t("create_merchant_title")}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? t("edit_merchant_desc")
              : t("create_merchant_desc")}
          </DialogDescription>
        </DialogHeader>

        {isEditing ? (
          <form
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            className="flex flex-col gap-5 py-2"
          >
            {editForm.formState.errors.root?.serverError?.message && (
              <Alert variant="destructive">
                <AlertDescription>
                  {editForm.formState.errors.root.serverError.message}
                </AlertDescription>
              </Alert>
            )}

            <FieldSet>
              <FieldLegend>{t("merchant_section_owner")}</FieldLegend>
              <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field data-invalid={!!editForm.formState.errors.name}>
                  <FieldLabel htmlFor="edit-merchant-name">
                    {t("owner_full_name")} *
                  </FieldLabel>
                  <Input
                    id="edit-merchant-name"
                    aria-invalid={!!editForm.formState.errors.name}
                    {...editForm.register("name")}
                  />
                  {editForm.formState.errors.name?.message && (
                    <FieldError>
                      {t(editForm.formState.errors.name.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!editForm.formState.errors.phone}>
                  <FieldLabel htmlFor="edit-merchant-phone">
                    {t("phone_number")} *
                  </FieldLabel>
                  <Input
                    id="edit-merchant-phone"
                    aria-invalid={!!editForm.formState.errors.phone}
                    {...editForm.register("phone")}
                  />
                  {editForm.formState.errors.phone?.message && (
                    <FieldError>
                      {t(editForm.formState.errors.phone.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!editForm.formState.errors.email}>
                  <FieldLabel htmlFor="edit-merchant-email">
                    {t("email_address")}
                  </FieldLabel>
                  <Input
                    id="edit-merchant-email"
                    type="email"
                    aria-invalid={!!editForm.formState.errors.email}
                    {...editForm.register("email")}
                  />
                  {editForm.formState.errors.email?.message && (
                    <FieldError>
                      {t(editForm.formState.errors.email.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!editForm.formState.errors.gender}>
                  <FieldLabel>{t("gender")} *</FieldLabel>
                  <Controller
                    control={editForm.control}
                    name="gender"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{genderLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="MALE">{t("male")}</SelectItem>
                            <SelectItem value="FEMALE">{t("female")}</SelectItem>
                            <SelectItem value="OTHER">{t("other")}</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="edit-merchant-address">
                    {t("owner_address")}
                  </FieldLabel>
                  <Input
                    id="edit-merchant-address"
                    {...editForm.register("address")}
                  />
                </Field>
              </FieldGroup>
            </FieldSet>

            <Separator />

            <FieldSet>
              <FieldLegend>{t("merchant_section_clinic")}</FieldLegend>
              <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field data-invalid={!!editForm.formState.errors.clinicName}>
                  <FieldLabel htmlFor="edit-clinic-name">
                    {t("clinic_name")} *
                  </FieldLabel>
                  <Input
                    id="edit-clinic-name"
                    aria-invalid={!!editForm.formState.errors.clinicName}
                    {...editForm.register("clinicName")}
                  />
                  {editForm.formState.errors.clinicName?.message && (
                    <FieldError>
                      {t(editForm.formState.errors.clinicName.message)}
                    </FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="edit-license">
                    {t("license_number")}
                  </FieldLabel>
                  <Input
                    id="edit-license"
                    {...editForm.register("licenseNumber")}
                  />
                </Field>

                <Field
                  className="sm:col-span-2"
                  data-invalid={!!editForm.formState.errors.clinicAddress}
                >
                  <FieldLabel htmlFor="edit-clinic-address">
                    {t("clinic_address")} *
                  </FieldLabel>
                  <Input
                    id="edit-clinic-address"
                    aria-invalid={!!editForm.formState.errors.clinicAddress}
                    {...editForm.register("clinicAddress")}
                  />
                  {editForm.formState.errors.clinicAddress?.message && (
                    <FieldError>
                      {t(editForm.formState.errors.clinicAddress.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!editForm.formState.errors.subdomain}>
                  <FieldLabel htmlFor="edit-subdomain">
                    {t("tenant_subdomain")}
                  </FieldLabel>
                  <Input
                    id="edit-subdomain"
                    placeholder="apollo-clinic"
                    aria-invalid={!!editForm.formState.errors.subdomain}
                    {...editForm.register("subdomain")}
                  />
                  <FieldDescription>
                    {previewSubdomain
                      ? `${previewSubdomain}.localhost`
                      : t("subdomain_hint")}
                  </FieldDescription>
                  {editForm.formState.errors.subdomain?.message && (
                    <FieldError>
                      {t(editForm.formState.errors.subdomain.message)}
                    </FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="edit-custom-domain">
                    {t("custom_domain")}
                  </FieldLabel>
                  <Input
                    id="edit-custom-domain"
                    placeholder="clinic.example.com"
                    {...editForm.register("customDomain")}
                  />
                </Field>

                <Field data-invalid={!!editForm.formState.errors.numberOfBeds}>
                  <FieldLabel htmlFor="edit-beds">
                    {t("number_of_beds")}
                  </FieldLabel>
                  <Input
                    id="edit-beds"
                    type="number"
                    min={0}
                    {...editForm.register("numberOfBeds", {
                      valueAsNumber: true,
                    })}
                  />
                </Field>

                <Field>
                  <FieldLabel>{t("account_status")}</FieldLabel>
                  <Controller
                    control={editForm.control}
                    name="status"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{statusLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                            <SelectItem value="INACTIVE">{t("inactive")}</SelectItem>
                            <SelectItem value="BANNED">{t("banned")}</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="edit-services">
                    {t("services_offered")}
                  </FieldLabel>
                  <Input
                    id="edit-services"
                    placeholder={t("services_offered_placeholder")}
                    {...editForm.register("servicesOfferedText")}
                  />
                  <FieldDescription>
                    {t("services_offered_hint")}
                  </FieldDescription>
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="edit-note">{t("admin_notes")}</FieldLabel>
                  <Textarea
                    id="edit-note"
                    rows={2}
                    {...editForm.register("note")}
                  />
                </Field>
              </FieldGroup>
            </FieldSet>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Spinner data-icon="inline-start" />}
                {t("save_changes")}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
            className="flex flex-col gap-5 py-2"
          >
            {createForm.formState.errors.root?.serverError?.message && (
              <Alert variant="destructive">
                <AlertDescription>
                  {createForm.formState.errors.root.serverError.message}
                </AlertDescription>
              </Alert>
            )}

            <FieldSet>
              <FieldLegend>{t("merchant_section_owner")}</FieldLegend>
              <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field data-invalid={!!createForm.formState.errors.name}>
                  <FieldLabel htmlFor="create-merchant-name">
                    {t("owner_full_name")} *
                  </FieldLabel>
                  <Input
                    id="create-merchant-name"
                    placeholder="Dr. Rahman"
                    aria-invalid={!!createForm.formState.errors.name}
                    {...createForm.register("name")}
                  />
                  {createForm.formState.errors.name?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.name.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!createForm.formState.errors.phone}>
                  <FieldLabel htmlFor="create-merchant-phone">
                    {t("phone_number")} *
                  </FieldLabel>
                  <Input
                    id="create-merchant-phone"
                    placeholder="01712345678"
                    aria-invalid={!!createForm.formState.errors.phone}
                    {...createForm.register("phone")}
                  />
                  {createForm.formState.errors.phone?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.phone.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!createForm.formState.errors.email}>
                  <FieldLabel htmlFor="create-merchant-email">
                    {t("email_address")}
                  </FieldLabel>
                  <Input
                    id="create-merchant-email"
                    type="email"
                    placeholder="owner@clinic.com"
                    aria-invalid={!!createForm.formState.errors.email}
                    {...createForm.register("email")}
                  />
                  {createForm.formState.errors.email?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.email.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!createForm.formState.errors.password}>
                  <FieldLabel htmlFor="create-merchant-password">
                    {t("login_password")} *
                  </FieldLabel>
                  <Input
                    id="create-merchant-password"
                    type="password"
                    placeholder="••••••••"
                    aria-invalid={!!createForm.formState.errors.password}
                    {...createForm.register("password")}
                  />
                  {createForm.formState.errors.password?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.password.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!createForm.formState.errors.gender}>
                  <FieldLabel>{t("gender")} *</FieldLabel>
                  <Controller
                    control={createForm.control}
                    name="gender"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{genderLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="MALE">{t("male")}</SelectItem>
                            <SelectItem value="FEMALE">{t("female")}</SelectItem>
                            <SelectItem value="OTHER">{t("other")}</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="create-merchant-address">
                    {t("owner_address")}
                  </FieldLabel>
                  <Input
                    id="create-merchant-address"
                    placeholder="Dhaka, Bangladesh"
                    {...createForm.register("address")}
                  />
                </Field>
              </FieldGroup>
            </FieldSet>

            <Separator />

            <FieldSet>
              <FieldLegend>{t("merchant_section_clinic")}</FieldLegend>
              <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field data-invalid={!!createForm.formState.errors.clinicName}>
                  <FieldLabel htmlFor="create-clinic-name">
                    {t("clinic_name")} *
                  </FieldLabel>
                  <Input
                    id="create-clinic-name"
                    placeholder="Shunno Diagnostic & Clinic"
                    aria-invalid={!!createForm.formState.errors.clinicName}
                    {...createForm.register("clinicName")}
                  />
                  {createForm.formState.errors.clinicName?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.clinicName.message)}
                    </FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="create-license">
                    {t("license_number")}
                  </FieldLabel>
                  <Input
                    id="create-license"
                    placeholder="LIC-2026-001"
                    {...createForm.register("licenseNumber")}
                  />
                </Field>

                <Field
                  className="sm:col-span-2"
                  data-invalid={!!createForm.formState.errors.clinicAddress}
                >
                  <FieldLabel htmlFor="create-clinic-address">
                    {t("clinic_address")} *
                  </FieldLabel>
                  <Input
                    id="create-clinic-address"
                    placeholder="House 12, Road 5, Dhanmondi, Dhaka"
                    aria-invalid={!!createForm.formState.errors.clinicAddress}
                    {...createForm.register("clinicAddress")}
                  />
                  {createForm.formState.errors.clinicAddress?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.clinicAddress.message)}
                    </FieldError>
                  )}
                </Field>

                <Field data-invalid={!!createForm.formState.errors.subdomain}>
                  <FieldLabel htmlFor="create-subdomain">
                    {t("tenant_subdomain")}
                  </FieldLabel>
                  <Input
                    id="create-subdomain"
                    placeholder="shunno"
                    aria-invalid={!!createForm.formState.errors.subdomain}
                    {...createForm.register("subdomain")}
                  />
                  <FieldDescription>
                    {previewSubdomain
                      ? `${previewSubdomain}.localhost`
                      : t("subdomain_hint")}
                  </FieldDescription>
                  {createForm.formState.errors.subdomain?.message && (
                    <FieldError>
                      {t(createForm.formState.errors.subdomain.message)}
                    </FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="create-custom-domain">
                    {t("custom_domain")}
                  </FieldLabel>
                  <Input
                    id="create-custom-domain"
                    placeholder="clinic.example.com"
                    {...createForm.register("customDomain")}
                  />
                </Field>

                <Field data-invalid={!!createForm.formState.errors.numberOfBeds}>
                  <FieldLabel htmlFor="create-beds">
                    {t("number_of_beds")}
                  </FieldLabel>
                  <Input
                    id="create-beds"
                    type="number"
                    min={0}
                    {...createForm.register("numberOfBeds", {
                      valueAsNumber: true,
                    })}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="create-services">
                    {t("services_offered")}
                  </FieldLabel>
                  <Input
                    id="create-services"
                    placeholder={t("services_offered_placeholder")}
                    {...createForm.register("servicesOfferedText")}
                  />
                </Field>
              </FieldGroup>
            </FieldSet>

            <Separator />

            <FieldSet>
              <FieldLegend>{t("merchant_section_subscription")}</FieldLegend>
              <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>{t("subscription_plan")}</FieldLabel>
                  <Controller
                    control={createForm.control}
                    name="subscriptionPackage"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{planLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value={NONE_PLAN_VALUE}>
                              {t("no_plan_demo")}
                            </SelectItem>
                            {plans.map((plan: any) => (
                              <SelectItem key={plan._id} value={plan._id}>
                                {plan.planName} (৳{plan.monthlyPrice})
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field>
                  <FieldLabel>{t("billing_cycle")}</FieldLabel>
                  <Controller
                    control={createForm.control}
                    name="billingCycle"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{cycleLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="demo">{t("cycle_demo")}</SelectItem>
                            <SelectItem value="monthly">{t("cycle_monthly")}</SelectItem>
                            <SelectItem value="half_yearly">{t("cycle_half_yearly")}</SelectItem>
                            <SelectItem value="yearly">{t("cycle_yearly")}</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field>
                  <FieldLabel>{t("subscription_status")}</FieldLabel>
                  <Controller
                    control={createForm.control}
                    name="subscriptionStatus"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{subStatusLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="DEMO">{t("demo")}</SelectItem>
                            <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                            <SelectItem value="PENDING">{t("pending")}</SelectItem>
                            <SelectItem value="EXPIRED">{t("expired")}</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field>
                  <FieldLabel>{t("account_status")}</FieldLabel>
                  <Controller
                    control={createForm.control}
                    name="status"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue>{statusLabel(field.value)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                            <SelectItem value="INACTIVE">{t("inactive")}</SelectItem>
                            <SelectItem value="BANNED">{t("banned")}</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </FieldGroup>
            </FieldSet>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Spinner data-icon="inline-start" />}
                {t("create_merchant")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
