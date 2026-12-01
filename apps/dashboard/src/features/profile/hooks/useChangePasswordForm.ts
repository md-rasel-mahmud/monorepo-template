import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { type FormInputConfig } from "@/components/common/form/FormInput"
import { useChangePasswordMutation } from "@/lib/store/api/services/user.service"
import { changePasswordSchema, type ChangePasswordFormData } from "../schemas"

export function useChangePasswordForm() {
  const { t } = useTranslation()
  const [changePassword, { isLoading }] = useChangePasswordMutation()

  const form = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const formFields = useMemo<FormInputConfig[]>(
    () => [
      {
        name: "currentPassword",
        label: t("current_password"),
        type: "password",
        placeholder: t("enter_current_password"),
        required: true,
        className: "sm:col-span-2",
      },
      {
        name: "newPassword",
        label: t("new_password"),
        type: "password",
        placeholder: t("enter_new_password"),
        required: true,
      },
      {
        name: "confirmPassword",
        label: t("confirm_password"),
        type: "password",
        placeholder: t("confirm_new_password"),
        required: true,
      },
    ],
    [t]
  )

  const handleSubmit = async (data: ChangePasswordFormData) => {
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }).unwrap()
      toast.success(t("password_changed_successfully"))
      form.reset()
    } catch {
      // error handled by middleware
    }
  }

  return {
    form,
    formFields,
    isLoading,
    handleSubmit,
  }
}
