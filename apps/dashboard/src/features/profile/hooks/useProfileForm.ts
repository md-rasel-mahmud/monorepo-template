import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { type FormInputConfig } from "@/components/common/form/FormInput"
import { Gender } from "@/enums/gender.enums"
import type { RootState } from "@/lib/store/store"
import { useUpdateCurrentUserMutation } from "@/lib/store/api/services/user.service"
import { profileSchema, type ProfileFormData } from "../schemas"

export function useProfileForm() {
  const { t } = useTranslation()
  const authUser = useSelector((state: RootState) => state.auth.user)
  const [isEditing, setIsEditing] = useState(false)
  const [updateCurrentUser, { isLoading: isSaving }] =
    useUpdateCurrentUserMutation()

  const userData = authUser?.user

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: userData?.name || "",
      phone: userData?.phone || "",
      email: userData?.email || "",
      gender: (userData?.gender as Gender) || Gender.MALE,
      address: userData?.address || "",
    },
  })

  useEffect(() => {
    if (!isEditing && userData) {
      form.reset({
        name: userData.name || "",
        phone: userData.phone || "",
        email: userData.email || "",
        gender: (userData.gender as Gender) || Gender.MALE,
        address: userData.address || "",
      })
    }
  }, [userData, isEditing, form])

  const formFields = useMemo<FormInputConfig[]>(
    () => [
      {
        name: "name",
        label: t("full name"),
        type: "text",
        placeholder: t("enter_full_name"),
        required: true,
      },
      {
        name: "phone",
        label: t("phone"),
        type: "text",
        disabled: true,
      },
      {
        name: "email",
        label: t("email"),
        type: "email",
        placeholder: "user@example.com",
      },
      {
        name: "gender",
        label: t("gender"),
        type: "select",
        placeholder: t("select_gender"),
        required: true,
        options: [
          { label: t("male"), value: Gender.MALE },
          { label: t("female"), value: Gender.FEMALE },
        ],
      },
      {
        name: "address",
        label: t("address"),
        type: "text",
        placeholder: t("enter_address"),
        className: "sm:col-span-2",
      },
    ],
    [t]
  )

  const handleSubmit = async (data: ProfileFormData) => {
    try {
      await updateCurrentUser({
        body: {
          name: data.name,
          email: data.email || undefined,
          gender: data.gender,
          address: data.address || undefined,
        },
      }).unwrap()
      toast.success(t("profile_updated"))
      setIsEditing(false)
    } catch {
      // error handled by middleware
    }
  }

  const handleCancel = () => {
    form.reset({
      name: userData?.name || "",
      phone: userData?.phone || "",
      email: userData?.email || "",
      gender: (userData?.gender as Gender) || Gender.MALE,
      address: userData?.address || "",
    })
    setIsEditing(false)
  }

  return {
    userData,
    isEditing,
    setIsEditing,
    isSaving,
    form,
    formFields,
    handleSubmit,
    handleCancel,
  }
}
