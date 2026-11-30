import React, { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { toast } from "sonner"
import {
  Building2,
  Calendar,
  CreditCard,
  Edit2,
  FileText,
  Globe,
  KeyRound,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card"
import { Badge } from "@repo/ui/badge"
import { Button } from "@repo/ui/button"
import { Separator } from "@repo/ui/separator"
import { Skeleton } from "@repo/ui/skeleton"
import { Spinner } from "@repo/ui/spinner"
import { Switch } from "@repo/ui/switch"
import { Input } from "@repo/ui/input"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/field"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/empty"
import { ConfirmDialog } from "@/components/common/dialog/ConfirmDialog"
import {
  useCreateMerchantClinicMutation,
  useDeleteMerchantClinicMutation,
  useGetMerchantDetailsQuery,
  useUpdateMerchantClinicMutation,
  type MerchantClinicBranch,
  type MerchantRecord,
} from "@/lib/store/api/services/merchant.service"
import {
  clinicBranchSchema,
  type ClinicBranchFormValues,
} from "./merchant-schemas"

interface MerchantDetailsSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchantId: string | null
  onEdit: (merchant: MerchantRecord) => void
  onManageSubscription: (merchant: MerchantRecord) => void
  onResetPassword: (merchant: MerchantRecord) => void
}

const BRANCH_DEFAULTS: ClinicBranchFormValues = {
  name: "",
  address: "",
  contactNumber: "",
  isMainBranch: false,
  active: true,
}

export const MerchantDetailsSheet: React.FC<MerchantDetailsSheetProps> = ({
  open,
  onOpenChange,
  merchantId,
  onEdit,
  onManageSubscription,
  onResetPassword,
}) => {
  const { t } = useTranslation()

  const { data: details, isLoading } = useGetMerchantDetailsQuery(
    merchantId || "",
    { skip: !merchantId || !open }
  )

  const [createClinic, { isLoading: isCreatingBranch }] =
    useCreateMerchantClinicMutation()
  const [updateClinic, { isLoading: isUpdatingBranch }] =
    useUpdateMerchantClinicMutation()
  const [deleteClinic, { isLoading: isDeletingBranch }] =
    useDeleteMerchantClinicMutation()

  const [isBranchFormOpen, setIsBranchFormOpen] = useState(false)
  const [editingBranch, setEditingBranch] =
    useState<MerchantClinicBranch | null>(null)
  const [branchToDelete, setBranchToDelete] =
    useState<MerchantClinicBranch | null>(null)

  const branchForm = useForm<ClinicBranchFormValues>({
    resolver: zodResolver(clinicBranchSchema),
    defaultValues: BRANCH_DEFAULTS,
  })

  const openAddBranch = () => {
    setEditingBranch(null)
    branchForm.reset(BRANCH_DEFAULTS)
    setIsBranchFormOpen(true)
  }

  const openEditBranch = (branch: MerchantClinicBranch) => {
    setEditingBranch(branch)
    branchForm.reset({
      name: branch.name || "",
      address: branch.address || "",
      contactNumber: branch.contactNumber || "",
      isMainBranch: Boolean(branch.isMainBranch),
      active: branch.active !== false,
    })
    setIsBranchFormOpen(true)
  }

  const handleSaveBranch = async (values: ClinicBranchFormValues) => {
    if (!merchantId) return
    try {
      if (editingBranch) {
        await updateClinic({
          merchantId,
          clinicId: editingBranch._id,
          data: values,
        }).unwrap()
        toast.success(t("branch_updated_success"))
      } else {
        await createClinic({
          merchantId,
          data: values,
        }).unwrap()
        toast.success(t("branch_created_success"))
      }
      setIsBranchFormOpen(false)
      setEditingBranch(null)
    } catch (err: any) {
      toast.error(err?.data?.message || t("branch_save_failed"))
    }
  }

  const handleToggleBranchActive = async (branch: MerchantClinicBranch) => {
    if (!merchantId) return
    try {
      await updateClinic({
        merchantId,
        clinicId: branch._id,
        data: { active: branch.active === false },
      }).unwrap()
      toast.success(t("branch_status_updated"))
    } catch (err: any) {
      toast.error(err?.data?.message || t("branch_save_failed"))
    }
  }

  const handleConfirmDeleteBranch = async () => {
    if (!merchantId || !branchToDelete) return
    try {
      await deleteClinic({
        merchantId,
        clinicId: branchToDelete._id,
      }).unwrap()
      toast.success(t("branch_deleted_success"))
      setBranchToDelete(null)
    } catch (err: any) {
      toast.error(err?.data?.message || t("branch_delete_failed"))
    }
  }

  const phone =
    details?.mobile || details?.phone || details?.user?.phone || "-"
  const email = details?.email || details?.user?.email || "-"
  const planName =
    typeof details?.subscriptionPackage === "object" &&
    details?.subscriptionPackage !== null
      ? details.subscriptionPackage.planName
      : t("no_plan_demo")

  const statusBadgeVariant = (status?: string) => {
    if (status === "BANNED") return "destructive"
    if (status === "INACTIVE") return "secondary"
    return "default"
  }

  const subBadgeVariant = (status?: string) => {
    if (status === "EXPIRED") return "destructive"
    if (status === "DEMO" || status === "PENDING") return "secondary"
    return "default"
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="pb-2">
            <SheetTitle className="flex items-center gap-2 text-xl font-bold">
              <Building2 className="size-5 text-primary" />
              <span>{details?.clinicName || t("merchant_details")}</span>
            </SheetTitle>
            <SheetDescription>
              {details
                ? `${details.name} • ${phone}`
                : t("merchant_details_desc")}
            </SheetDescription>
          </SheetHeader>

          {isLoading || !details ? (
            <div className="flex flex-col gap-4 px-4 pb-6">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </div>
          ) : (
            <div className="flex flex-col gap-5 px-4 pb-6">
              {/* Quick Actions Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(details)}
                >
                  <Edit2 data-icon="inline-start" />
                  {t("edit_merchant")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onManageSubscription(details)}
                >
                  <CreditCard data-icon="inline-start" />
                  {t("manage_subscription")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onResetPassword(details)}
                >
                  <KeyRound data-icon="inline-start" />
                  {t("reset_password")}
                </Button>
              </div>

              <Tabs defaultValue="overview" className="flex flex-col gap-4">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
                  <TabsTrigger value="branches">
                    {t("clinic_branches")} ({details.clinics?.length ?? 0})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="flex flex-col gap-4">
                  {/* Footprint Metrics */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <Card>
                      <CardContent className="flex items-center gap-3 p-3.5">
                        <Building2 className="size-4 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {t("clinics")}
                          </div>
                          <div className="text-lg font-bold">
                            {details.stats?.totalClinics ?? 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex items-center gap-3 p-3.5">
                        <Stethoscope className="size-4 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {t("doctors")}
                          </div>
                          <div className="text-lg font-bold">
                            {details.stats?.totalDoctors ?? 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex items-center gap-3 p-3.5">
                        <Users className="size-4 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {t("patients")}
                          </div>
                          <div className="text-lg font-bold">
                            {details.stats?.totalPatients ?? 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex items-center gap-3 p-3.5">
                        <UserCheck className="size-4 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {t("staff")}
                          </div>
                          <div className="text-lg font-bold">
                            {details.stats?.totalStaff ?? 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex items-center gap-3 p-3.5">
                        <Calendar className="size-4 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {t("appointments")}
                          </div>
                          <div className="text-lg font-bold">
                            {details.stats?.totalAppointments ?? 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex items-center gap-3 p-3.5">
                        <FileText className="size-4 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {t("invoices")}
                          </div>
                          <div className="text-lg font-bold">
                            {details.stats?.totalInvoices ?? 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Owner & Account Card */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold">
                        {t("merchant_section_owner")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">{t("name")}</span>
                        <span className="font-medium">{details.name}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">{t("phone")}</span>
                        <span className="font-medium">{phone}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">{t("email")}</span>
                        <span className="font-medium">{email}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {t("account_status")}
                        </span>
                        <Badge variant={statusBadgeVariant(details.status)}>
                          {details.status}
                        </Badge>
                      </div>
                      {details.createdAt && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            {t("registered_on")}
                          </span>
                          <span className="font-medium">
                            {format(new Date(details.createdAt), "MMM dd, yyyy")}
                          </span>
                        </div>
                      )}
                      {details.note && (
                        <>
                          <Separator />
                          <div>
                            <span className="text-xs text-muted-foreground">
                              {t("admin_notes")}
                            </span>
                            <p className="mt-1 text-sm">{details.note}</p>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>

                  {/* Clinic & Tenant Domain Card */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold">
                        {t("merchant_section_clinic")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {t("clinic_address")}
                        </span>
                        <span className="text-right font-medium">
                          {details.clinicAddress}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {t("license_number")}
                        </span>
                        <span className="font-mono text-xs font-medium">
                          {details.licenseNumber || "-"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Globe className="size-3.5" />
                          {t("tenant_domain")}
                        </span>
                        <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-primary">
                          {details.subdomain
                            ? `${details.subdomain}.localhost`
                            : details.domain && details.domain !== ".localhost"
                              ? details.domain
                              : "-"}
                        </code>
                      </div>
                      {details.customDomain && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            {t("custom_domain")}
                          </span>
                          <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs">
                            {details.customDomain}
                          </code>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {t("number_of_beds")}
                        </span>
                        <span className="font-medium">
                          {details.numberOfBeds ?? 0}
                        </span>
                      </div>
                      {Array.isArray(details.servicesOffered) &&
                        details.servicesOffered.length > 0 && (
                          <div className="flex flex-col gap-1.5 pt-1">
                            <span className="text-xs text-muted-foreground">
                              {t("services_offered")}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {details.servicesOffered.map((svc, idx) => (
                                <Badge key={`${svc}-${idx}`} variant="secondary">
                                  {svc}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                    </CardContent>
                  </Card>

                  {/* Subscription Card */}
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                        <ShieldCheck className="size-4 text-primary" />
                        <span>{t("subscription")}</span>
                      </CardTitle>
                      <Badge variant={subBadgeVariant(details.subscriptionStatus)}>
                        {details.subscriptionStatus || "DEMO"}
                      </Badge>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {t("subscription_plan")}
                        </span>
                        <span className="font-semibold">{planName}</span>
                      </div>
                      {details.subscriptionStartDate && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            {t("start_date")}
                          </span>
                          <span>
                            {format(
                              new Date(details.subscriptionStartDate),
                              "MMM dd, yyyy"
                            )}
                          </span>
                        </div>
                      )}
                      {details.subscriptionEndDate && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            {t("end_date")}
                          </span>
                          <span>
                            {format(
                              new Date(details.subscriptionEndDate),
                              "MMM dd, yyyy"
                            )}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="branches" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">
                        {t("clinic_branches")}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {t("clinic_branches_desc")}
                      </p>
                    </div>
                    <Button size="sm" onClick={openAddBranch}>
                      <Plus data-icon="inline-start" />
                      {t("add_branch")}
                    </Button>
                  </div>

                  {isBranchFormOpen && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold">
                          {editingBranch ? t("edit_branch") : t("add_branch")}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form
                          onSubmit={branchForm.handleSubmit(handleSaveBranch)}
                          className="flex flex-col gap-4"
                        >
                          <FieldGroup>
                            <Field
                              data-invalid={!!branchForm.formState.errors.name}
                            >
                              <FieldLabel htmlFor="branch-name">
                                {t("branch_name")} *
                              </FieldLabel>
                              <Input
                                id="branch-name"
                                placeholder="Uttara Branch"
                                aria-invalid={!!branchForm.formState.errors.name}
                                {...branchForm.register("name")}
                              />
                              {branchForm.formState.errors.name?.message && (
                                <FieldError>
                                  {t(branchForm.formState.errors.name.message)}
                                </FieldError>
                              )}
                            </Field>

                            <Field>
                              <FieldLabel htmlFor="branch-address">
                                {t("address")}
                              </FieldLabel>
                              <Input
                                id="branch-address"
                                placeholder="Sector 7, Uttara, Dhaka"
                                {...branchForm.register("address")}
                              />
                            </Field>

                            <Field>
                              <FieldLabel htmlFor="branch-phone">
                                {t("contact_number")}
                              </FieldLabel>
                              <Input
                                id="branch-phone"
                                placeholder="01712345678"
                                {...branchForm.register("contactNumber")}
                              />
                            </Field>

                            <div className="flex flex-wrap items-center gap-6">
                              <div className="flex items-center gap-2">
                                <Controller
                                  control={branchForm.control}
                                  name="isMainBranch"
                                  render={({ field }) => (
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  )}
                                />
                                <span className="text-sm">
                                  {t("main_branch")}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Controller
                                  control={branchForm.control}
                                  name="active"
                                  render={({ field }) => (
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  )}
                                />
                                <span className="text-sm">{t("active")}</span>
                              </div>
                            </div>
                          </FieldGroup>

                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setIsBranchFormOpen(false)}
                            >
                              {t("cancel")}
                            </Button>
                            <Button
                              type="submit"
                              size="sm"
                              disabled={isCreatingBranch || isUpdatingBranch}
                            >
                              {(isCreatingBranch || isUpdatingBranch) && (
                                <Spinner data-icon="inline-start" />
                              )}
                              {t("save")}
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  )}

                  {!details.clinics || details.clinics.length === 0 ? (
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <Building2 />
                        </EmptyMedia>
                        <EmptyTitle>{t("no_branches_found")}</EmptyTitle>
                        <EmptyDescription>
                          {t("no_branches_desc")}
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {details.clinics.map((branch) => (
                        <Card key={branch._id}>
                          <CardContent className="flex items-start justify-between gap-3 p-4">
                            <div className="flex flex-col gap-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold">
                                  {branch.name}
                                </span>
                                {branch.isMainBranch && (
                                  <Badge variant="default">
                                    {t("main_branch")}
                                  </Badge>
                                )}
                                <Badge
                                  variant={
                                    branch.active !== false
                                      ? "secondary"
                                      : "outline"
                                  }
                                >
                                  {branch.active !== false
                                    ? t("active")
                                    : t("inactive")}
                                </Badge>
                              </div>
                              {branch.address && (
                                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <MapPin className="size-3.5" />
                                  {branch.address}
                                </span>
                              )}
                              {branch.contactNumber && (
                                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <Phone className="size-3.5" />
                                  {branch.contactNumber}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleToggleBranchActive(branch)}
                              >
                                {branch.active !== false
                                  ? t("deactivate")
                                  : t("activate")}
                              </Button>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                onClick={() => openEditBranch(branch)}
                                aria-label={t("edit_branch")}
                              >
                                <Edit2 />
                              </Button>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                className="text-destructive hover:bg-destructive/10"
                                onClick={() => setBranchToDelete(branch)}
                                aria-label={t("delete")}
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(branchToDelete)}
        onOpenChange={(next) =>
          !next && !isDeletingBranch && setBranchToDelete(null)
        }
        title={t("confirm_delete_branch")}
        description={
          branchToDelete
            ? t("confirm_delete_branch_desc", { name: branchToDelete.name })
            : undefined
        }
        confirmText={t("delete")}
        cancelText={t("cancel")}
        isLoading={isDeletingBranch}
        onConfirm={handleConfirmDeleteBranch}
      />
    </>
  )
}
