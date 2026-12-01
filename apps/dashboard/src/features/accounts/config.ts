import { type TFunction } from "i18next"
import { type FormInputConfig } from "@/components/common/form/FormInput"
import { Gender } from "@/enums/gender.enums"
import { UserStatus } from "@/enums/status.enum"

export const buildAccountFormFields = (
  t: TFunction,
  isEditing: boolean
): FormInputConfig[] => [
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
    placeholder: t("enter your phone number"),
    required: true,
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
    options: [
      { label: t("male"), value: Gender.MALE },
      { label: t("female"), value: Gender.FEMALE },
    ],
  },
  {
    name: "status",
    label: t("status"),
    type: "select",
    placeholder: t("select_status"),
    options: [
      { label: t("active"), value: UserStatus.ACTIVE },
      { label: t("inactive"), value: UserStatus.INACTIVE },
      { label: t("banned"), value: UserStatus.BANNED },
    ],
  },
  {
    name: "password",
    label: isEditing ? t("new_password_optional") : t("password"),
    type: "password",
    placeholder: t("enter your password"),
    required: !isEditing,
  },
  {
    name: "address",
    label: t("address"),
    type: "text",
    placeholder: t("enter_address"),
    className: "sm:col-span-2",
  },
]
