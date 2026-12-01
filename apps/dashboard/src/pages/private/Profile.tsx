import { useTranslation } from "react-i18next"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@repo/ui/card"
import { Button } from "@repo/ui/button"
import { Badge } from "@repo/ui/badge"
import { Avatar, AvatarFallback } from "@repo/ui/avatar"
import { FormInput } from "@/components/common/form/FormInput"
import {
  IconEdit,
  IconDeviceFloppy,
  IconX,
  IconUser,
} from "@tabler/icons-react"
import { useProfileForm } from "@/features/profile"

const getInitials = (name: string) =>
  name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U"

const ProfilePage = () => {
  const { t } = useTranslation()
  const {
    userData,
    isEditing,
    setIsEditing,
    isSaving,
    form,
    formFields,
    handleSubmit,
    handleCancel,
  } = useProfileForm()

  const roleLabel = t(String(userData?.role || "user").toLowerCase(), {
    defaultValue: userData?.role,
  })

  return (
    <div className="fadeIn mx-auto w-full max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("profile")}</h1>
          <p className="text-muted-foreground">
            {t("manage_your_profile_information")}
          </p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <IconEdit className="size-4" />
            {t("edit")}
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              <IconX className="size-4" />
              {t("cancel")}
            </Button>
            <Button
              onClick={form.handleSubmit(handleSubmit)}
              disabled={isSaving}
            >
              <IconDeviceFloppy className="size-4" />
              {isSaving ? t("saving") : t("save")}
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          {isEditing ? (
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle>{t("basic_information")}</CardTitle>
                  <CardDescription>
                    {t("basic_info_description")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormInput control={form.control} formData={formFields} />
                </CardContent>
              </Card>
            </form>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{t("basic_information")}</CardTitle>
                <CardDescription>{t("basic_info_description")}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {t("full name")}
                  </p>
                  <p className="font-medium">{userData?.name || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("phone")}</p>
                  <p className="font-medium">{userData?.phone || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("email")}</p>
                  <p className="font-medium">{userData?.email || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("gender")}</p>
                  <p className="font-medium">
                    {userData?.gender
                      ? t(String(userData.gender).toLowerCase(), {
                          defaultValue: userData.gender,
                        })
                      : "—"}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    {t("address")}
                  </p>
                  <p className="font-medium">{userData?.address || "—"}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
            <Avatar className="size-20">
              <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                {userData?.name ? (
                  getInitials(userData.name)
                ) : (
                  <IconUser className="size-8" />
                )}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h3 className="text-lg font-semibold">
                {userData?.name || "—"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {userData?.phone || ""}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="secondary">{roleLabel}</Badge>
              {userData?.status && (
                <Badge
                  variant={
                    userData.status === "BANNED"
                      ? "destructive"
                      : userData.status === "INACTIVE"
                        ? "secondary"
                        : "default"
                  }
                >
                  {t(String(userData.status).toLowerCase(), {
                    defaultValue: userData.status,
                  })}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ProfilePage
