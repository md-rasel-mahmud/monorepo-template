import React, { useEffect } from "react"
import { useForm } from "react-hook-form"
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/field"
import { Input } from "@repo/ui/input"
import { Button } from "@repo/ui/button"
import { Spinner } from "@repo/ui/spinner"
import { Alert, AlertDescription } from "@repo/ui/alert"
import {
  useResetMerchantPasswordMutation,
  type MerchantRecord,
} from "@/lib/store/api/services/merchant.service"
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "./merchant-schemas"

interface MerchantPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: MerchantRecord | null
}

export const MerchantPasswordDialog: React.FC<MerchantPasswordDialogProps> = ({
  open,
  onOpenChange,
  merchant,
}) => {
  const { t } = useTranslation()
  const [resetPassword, { isLoading }] = useResetMerchantPasswordMutation()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  useEffect(() => {
    if (open) {
      reset({ password: "", confirmPassword: "" })
    }
  }, [open, reset])

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!merchant) return
    try {
      await resetPassword({
        id: merchant._id,
        password: values.password,
      }).unwrap()
      toast.success(t("merchant_password_reset_success"))
      onOpenChange(false)
    } catch (err: any) {
      const message =
        err?.data?.message ||
        err?.message ||
        t("merchant_password_reset_failed")
      setError("root.serverError", { message })
      toast.error(message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isLoading && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("reset_merchant_password")}</DialogTitle>
          <DialogDescription>
            {merchant
              ? t("reset_merchant_password_desc", {
                  name: merchant.name,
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
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="reset-new-password">
                {t("new_password")} *
              </FieldLabel>
              <Input
                id="reset-new-password"
                type="password"
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              {errors.password?.message && (
                <FieldError>{t(errors.password.message)}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.confirmPassword}>
              <FieldLabel htmlFor="reset-confirm-password">
                {t("confirm_password")} *
              </FieldLabel>
              <Input
                id="reset-confirm-password"
                type="password"
                placeholder="••••••••"
                aria-invalid={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
              {errors.confirmPassword?.message && (
                <FieldError>{t(errors.confirmPassword.message)}</FieldError>
              )}
            </Field>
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
              {t("reset_password")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
