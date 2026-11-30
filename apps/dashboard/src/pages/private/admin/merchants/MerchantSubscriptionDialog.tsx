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
  FieldGroup,
  FieldLabel,
} from "@repo/ui/field"
import { Input } from "@repo/ui/input"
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
import {
  useAssignMerchantSubscriptionMutation,
  type MerchantRecord,
} from "@/lib/store/api/services/merchant.service"
import { useGetAllSubscriptionPlansQuery } from "@/lib/store/api/services/subscription.service"
import {
  assignSubscriptionSchema,
  type AssignSubscriptionFormValues,
} from "./merchant-schemas"

interface MerchantSubscriptionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: MerchantRecord | null
}

const NONE_PLAN_VALUE = "__NONE__"

const toInputDate = (iso?: string) => {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return d.toISOString().slice(0, 10)
}

export const MerchantSubscriptionDialog: React.FC<
  MerchantSubscriptionDialogProps
> = ({ open, onOpenChange, merchant }) => {
  const { t } = useTranslation()
  const { data: plansData = [] } = useGetAllSubscriptionPlansQuery()
  const plans = Array.isArray(plansData)
    ? plansData
    : (plansData as any)?.data || []

  const [assignSubscription, { isLoading }] =
    useAssignMerchantSubscriptionMutation()

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AssignSubscriptionFormValues>({
    resolver: zodResolver(assignSubscriptionSchema),
    defaultValues: {
      subscriptionPackage: NONE_PLAN_VALUE,
      subscriptionStatus: "ACTIVE",
      billingCycle: "monthly",
      subscriptionStartDate: "",
      subscriptionEndDate: "",
    },
  })

  useEffect(() => {
    if (!open || !merchant) return
    const pkgId =
      typeof merchant.subscriptionPackage === "object" &&
      merchant.subscriptionPackage !== null
        ? merchant.subscriptionPackage._id
        : typeof merchant.subscriptionPackage === "string"
          ? merchant.subscriptionPackage
          : NONE_PLAN_VALUE

    const status =
      merchant.subscriptionStatus === "DEMO" ||
      merchant.subscriptionStatus === "EXPIRED" ||
      merchant.subscriptionStatus === "PENDING"
        ? merchant.subscriptionStatus
        : "ACTIVE"

    reset({
      subscriptionPackage: pkgId || NONE_PLAN_VALUE,
      subscriptionStatus: status,
      billingCycle: pkgId && pkgId !== NONE_PLAN_VALUE ? "monthly" : "demo",
      subscriptionStartDate: toInputDate(merchant.subscriptionStartDate),
      subscriptionEndDate: toInputDate(merchant.subscriptionEndDate),
    })
  }, [open, merchant, reset])

  const selectedCycle = useWatch({ control, name: "billingCycle" })

  const planLabel = (val?: string) => {
    if (!val || val === NONE_PLAN_VALUE) return t("no_plan_demo")
    const found = plans.find((p: any) => p._id === val)
    return found
      ? `${found.planName} (৳${found.monthlyPrice} / ${t("mo")})`
      : t("select_plan")
  }

  const subStatusLabel = (val?: string) =>
    val === "DEMO"
      ? t("demo")
      : val === "PENDING"
        ? t("pending")
        : val === "EXPIRED"
          ? t("expired")
          : t("active")

  const cycleLabel = (val?: string) =>
    val === "demo"
      ? t("cycle_demo")
      : val === "half_yearly"
        ? t("cycle_half_yearly")
        : val === "yearly"
          ? t("cycle_yearly")
          : val === "custom"
            ? t("cycle_custom")
            : t("cycle_monthly")

  const onSubmit = async (values: AssignSubscriptionFormValues) => {
    if (!merchant) return
    try {
      const hasPlan =
        values.subscriptionPackage &&
        values.subscriptionPackage !== NONE_PLAN_VALUE

      await assignSubscription({
        id: merchant._id,
        data: {
          subscriptionPackage: hasPlan ? values.subscriptionPackage : null,
          subscriptionStatus: values.subscriptionStatus,
          billingCycle: values.billingCycle,
          subscriptionStartDate:
            values.billingCycle === "custom" && values.subscriptionStartDate
              ? new Date(values.subscriptionStartDate).toISOString()
              : undefined,
          subscriptionEndDate:
            values.billingCycle === "custom" && values.subscriptionEndDate
              ? new Date(values.subscriptionEndDate).toISOString()
              : undefined,
        },
      }).unwrap()

      toast.success(t("merchant_subscription_updated"))
      onOpenChange(false)
    } catch (err: any) {
      const message =
        err?.data?.message ||
        err?.message ||
        t("merchant_subscription_update_failed")
      setError("root.serverError", { message })
      toast.error(message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isLoading && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("manage_merchant_subscription")}</DialogTitle>
          <DialogDescription>
            {merchant
              ? t("manage_merchant_subscription_desc", {
                  clinic: merchant.clinicName,
                })
              : ""}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 py-2">
          {errors.root?.serverError?.message && (
            <Alert variant="destructive">
              <AlertDescription>
                {errors.root.serverError.message}
              </AlertDescription>
            </Alert>
          )}

          <FieldGroup>
            <Field>
              <FieldLabel>{t("subscription_plan")}</FieldLabel>
              <Controller
                control={control}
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
                            {plan.planName} (৳{plan.monthlyPrice} / {t("mo")})
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>{t("subscription_status")}</FieldLabel>
                <Controller
                  control={control}
                  name="subscriptionStatus"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue>{subStatusLabel(field.value)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                          <SelectItem value="DEMO">{t("demo")}</SelectItem>
                          <SelectItem value="PENDING">{t("pending")}</SelectItem>
                          <SelectItem value="EXPIRED">{t("expired")}</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel>{t("billing_cycle")}</FieldLabel>
                <Controller
                  control={control}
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
                          <SelectItem value="custom">{t("cycle_custom")}</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            {selectedCycle === "custom" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="sub-start-date">
                    {t("start_date")}
                  </FieldLabel>
                  <Input
                    id="sub-start-date"
                    type="date"
                    {...register("subscriptionStartDate")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="sub-end-date">
                    {t("end_date")}
                  </FieldLabel>
                  <Input
                    id="sub-end-date"
                    type="date"
                    {...register("subscriptionEndDate")}
                  />
                </Field>
              </div>
            ) : (
              <FieldDescription>
                {t("subscription_cycle_auto_hint")}
              </FieldDescription>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => onOpenChange(false)}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Spinner data-icon="inline-start" />}
              {t("update_subscription")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
