import React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Button } from "@repo/ui/button"
import { Input } from "@repo/ui/input"
import { Label } from "@repo/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/select"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Gender } from "@/enums/gender.enums"
import { APP_CONFIG } from "@/config/app.config"
import { useSignupMutation } from "@/lib/store/api/services/auth.service"

const phoneRegex = /^(?:\+?8801|01)[3-9]\d{8}$/

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    phone: z
      .string()
      .regex(
        phoneRegex,
        "Enter a valid Bangladeshi phone number (e.g. 017xxxxxxxx)"
      ),
    email: z
      .string()
      .email("Invalid email address")
      .optional()
      .or(z.literal("")),
    gender: z.enum([Gender.MALE, Gender.FEMALE]),
    address: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),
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
  const [signupMutation, { isLoading: isSubmitting }] = useSignupMutation()

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: DEFAULT_VALUES,
  })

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
        description: t("welcome_to_rajshahir_hat"),
      })
    } catch (err: any) {
      const msg =
        err?.data?.message || err?.message || t("registration_failed")
      toast.error(t("signup_failed"), { description: msg })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <div className="w-full max-w-xl space-y-6">
        <div className="space-y-2 text-center">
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
            <CardDescription>{t("signup_description")}</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">{t("full name")} *</Label>
                  <Input
                    id="name"
                    placeholder={t("enter_full_name")}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">{t("phone number")} *</Label>
                  <Input
                    id="phone"
                    placeholder="017xxxxxxxx"
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p className="text-xs text-destructive">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">
                    {t("email")} ({t("optional")})
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="email@example.com"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="gender">{t("gender")} *</Label>
                  <Controller
                    control={control}
                    name="gender"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("select_gender")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Gender.MALE}>
                            {t("male")}
                          </SelectItem>
                          <SelectItem value={Gender.FEMALE}>
                            {t("female")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="address">
                    {t("address")} ({t("optional")})
                  </Label>
                  <Input
                    id="address"
                    placeholder={t("enter_address")}
                    {...register("address")}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">{t("password")} *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    {...register("password")}
                  />
                  {errors.password && (
                    <p className="text-xs text-destructive">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">
                    {t("confirm_password")} *
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    {...register("confirmPassword")}
                  />
                  {errors.confirmPassword && (
                    <p className="text-xs text-destructive">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full py-5 text-base font-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("registering")}
                  </>
                ) : (
                  t("signup")
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t py-4">
            <div className="text-sm text-muted-foreground">
              {t("already_have_account")}{" "}
              <Link
                to="/auth/login"
                className="font-semibold text-primary hover:underline"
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
