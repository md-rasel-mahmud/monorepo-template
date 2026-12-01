import React, { useMemo } from "react"
import { Link, useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Button } from "@repo/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import {
  FormInput,
  type FormInputConfig,
} from "@/components/common/form/FormInput"
import { APP_CONFIG } from "@/config/app.config"
import { Gender } from "@/enums/gender.enums"
import { useSignupMutation } from "@/lib/store/api/services/auth.service"

const signupSchema = z
  .object({
    name: z.string().min(2, "Full name is required"),
    phone: z.string().min(10, "Valid phone number is required"),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    gender: z.nativeEnum(Gender),
    address: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

type SignUpFormValues = z.infer<typeof signupSchema>

const DEFAULT_VALUES: SignUpFormValues = {
  name: "",
  phone: "",
  email: "",
  gender: Gender.MALE,
  address: "",
  password: "",
  confirmPassword: "",
}

export const SignUp: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [signupMutation, { isLoading }] = useSignupMutation()

  const { handleSubmit, control, setError } = useForm<SignUpFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: DEFAULT_VALUES,
  })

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
        label: t("phone number"),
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
      {
        name: "password",
        label: t("password"),
        type: "password",
        placeholder: t("enter your password"),
        required: true,
      },
      {
        name: "confirmPassword",
        label: t("confirm_password"),
        type: "password",
        placeholder: t("confirm_password"),
        required: true,
      },
    ],
    [t]
  )

  const onSubmit = async (values: SignUpFormValues) => {
    try {
      await signupMutation({
        postBody: {
          name: values.name,
          phone: values.phone,
          email: values.email || undefined,
          gender: values.gender,
          address: values.address || undefined,
          password: values.password,
        },
        setError,
        navigate,
      }).unwrap()

      toast.success(t("registration_successful"), {
        description: t("welcome_to_app", { appName: APP_CONFIG.appName }),
      })
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || t("registration_failed")
      toast.error(t("signup_failed"), { description: msg })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <div className="w-full max-w-xl space-y-6">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <img
              src="/logo.svg"
              alt={APP_CONFIG.appName}
              className="size-12 rounded-xl object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            {APP_CONFIG.appName}
          </h1>
          <p className="text-muted-foreground">
            {t("create an account to get started")}
          </p>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>{t("signup")}</CardTitle>
            <CardDescription>
              {t("signup_description", { appName: APP_CONFIG.appName })}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput control={control} formData={formFields} />
              </div>

              <Button
                type="submit"
                className="w-full py-5"
                disabled={isLoading}
              >
                {isLoading ? t("registering") : t("signup")}
              </Button>
            </form>
          </CardContent>

          <CardFooter>
            <div className="w-full text-center text-sm text-muted-foreground">
              {t("already_have_account")}{" "}
              <Link
                to="/auth/login"
                className="text-primary hover:underline"
              >
                {t("login_here")}
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default SignUp
