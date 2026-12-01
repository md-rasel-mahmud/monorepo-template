import { useTranslation } from "react-i18next"
import { IconLock } from "@tabler/icons-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Button } from "@repo/ui/button"
import { FormInput } from "@/components/common/form/FormInput"
import { useChangePasswordForm } from "@/features/profile"

const ChangePasswordPage = () => {
  const { t } = useTranslation()
  const { form, formFields, isLoading, handleSubmit } = useChangePasswordForm()

  return (
    <div className="fadeIn mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {t("change_password")}
        </h1>
        <p className="text-muted-foreground">
          {t("change_password_description")}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconLock className="size-5" />
            {t("change_password")}
          </CardTitle>
          <CardDescription>{t("change_password_description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput control={form.control} formData={formFields} />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={isLoading}>
                <IconLock className="size-4" />
                {isLoading ? t("updating_password") : t("update_password")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ChangePasswordPage
