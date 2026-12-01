import React, { useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Button } from "@repo/ui/button"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"
import { useForm, type FieldValues } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  FormInput,
  type FormInputConfig,
} from "@/components/common/form/FormInput"
import { APP_CONFIG } from "@/config/app.config"
import { useLoginMutation } from "@/lib/store/api/services/auth.service"
import { useSelector, useDispatch } from "react-redux"
import { type RootState } from "@/lib/store/store"
import { resetUser } from "@/lib/store/slices/auth.slice"

type LoginFormValues = {
  phone: string
  password: string
}

const LOGIN_DEFAULT_VALUES: LoginFormValues = {
  phone: "",
  password: "",
}

const Login: React.FC = () => {
  const dispatch = useDispatch()
  const [loginMutation, { isLoading }] = useLoginMutation()
  const currentUser = useSelector((state: RootState) => state.auth.user)
  const reduxToken = useSelector((state: RootState) => state.auth.token)
  const token =
    reduxToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null)

  const loginValidationSchema = z.object({
    phone: z.string().min(1, "Phone number is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  })

  const { t } = useTranslation()
  const navigate = useNavigate()
  const { handleSubmit, control, setError } = useForm({
    defaultValues: LOGIN_DEFAULT_VALUES,
    mode: "all",
    resolver: zodResolver(loginValidationSchema),
  })

  const formData: FormInputConfig[] = [
    {
      name: "phone",
      label: t("phone number"),
      placeholder: t("enter your phone number"),
      type: "text",
      required: true,
    },
    {
      name: "password",
      label: t("password"),
      type: "password",
      placeholder: t("enter your password"),
      required: true,
    },
  ]

  const formSubmit = (data: FieldValues) => {
    loginMutation({ postBody: data, setError, navigate })
  }

  useEffect(() => {
    if (!token && currentUser) {
      dispatch(resetUser())
      return
    }

    if (token && currentUser?.user?.role) {
      navigate("/dashboard", { replace: true })
    }
  }, [currentUser, token, navigate, dispatch])

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <img
              src="/logo.svg"
              alt={APP_CONFIG.appName}
              className="size-12 rounded-xl object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-primary">
            {APP_CONFIG.appName}
          </h1>
          <p className="text-muted-foreground">
            {t("login_subtitle", { appName: APP_CONFIG.appName })}
          </p>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>{t("login to your account")}</CardTitle>
            <CardDescription>{t("enter_credentials")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(formSubmit)}
              className="grid grid-cols-1 gap-2"
            >
              <FormInput
                control={control as unknown as any}
                formData={formData}
              />

              <Button
                type="submit"
                className="w-full py-5"
                disabled={isLoading}
              >
                {isLoading ? t("logging_in") : t("login")}
              </Button>
            </form>
          </CardContent>

          <CardFooter>
            <div className="w-full text-center text-sm text-muted-foreground">
              <div>
                {t("don't have an account?")}{" "}
                <Link
                  to="/auth/signup"
                  className="text-primary hover:underline"
                >
                  {t("signup now")}
                </Link>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default Login
