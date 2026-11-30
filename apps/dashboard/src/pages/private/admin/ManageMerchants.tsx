import React, { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { toast } from "sonner"
import {
  ArrowUpDown,
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Edit2,
  Eye,
  KeyRound,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Button, buttonVariants } from "@repo/ui/button"
import { Badge } from "@repo/ui/badge"
import { Input } from "@repo/ui/input"
import { Skeleton } from "@repo/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/table"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@repo/ui/avatar"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/empty"
import { ConfirmDialog } from "@/components/common/dialog/ConfirmDialog"
import {
  useDeleteMerchantMutation,
  useGetAggregatedMerchantsQuery,
  useUpdateMerchantStatusMutation,
  type MerchantRecord,
} from "@/lib/store/api/services/merchant.service"
import { MerchantFormDialog } from "./merchants/MerchantFormDialog"
import { MerchantSubscriptionDialog } from "./merchants/MerchantSubscriptionDialog"
import { MerchantPasswordDialog } from "./merchants/MerchantPasswordDialog"
import { MerchantDetailsSheet } from "./merchants/MerchantDetailsSheet"

type SortField = "clinicName" | "status" | "subscriptionStatus" | "createdAt"
type SortDirection = "asc" | "desc"

const formatTenantDomain = (row: MerchantRecord) => {
  if (row.subdomain?.trim()) return `${row.subdomain.trim()}.localhost`
  if (row.domain && row.domain !== ".localhost") return row.domain
  return "-"
}

export const ManageMerchants: React.FC = () => {
  const { t } = useTranslation()

  const {
    data: merchantsData = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetAggregatedMerchantsQuery()

  const merchants = useMemo(
    () => (Array.isArray(merchantsData) ? merchantsData : []),
    [merchantsData]
  )

  const [updateMerchantStatus] = useUpdateMerchantStatusMutation()
  const [deleteMerchant, { isLoading: isDeleting }] =
    useDeleteMerchantMutation()

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [subscriptionFilter, setSubscriptionFilter] = useState<string>("ALL")
  const [sortField, setSortField] = useState<SortField>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingMerchant, setEditingMerchant] =
    useState<MerchantRecord | null>(null)

  const [subscriptionMerchant, setSubscriptionMerchant] =
    useState<MerchantRecord | null>(null)
  const [passwordMerchant, setPasswordMerchant] =
    useState<MerchantRecord | null>(null)
  const [detailsMerchantId, setDetailsMerchantId] = useState<string | null>(
    null
  )
  const [merchantToDelete, setMerchantToDelete] =
    useState<MerchantRecord | null>(null)

  const metrics = useMemo(() => {
    let activeCount = 0
    let paidSubCount = 0
    let demoOrExpiringCount = 0

    for (const m of merchants) {
      if (m.status === "ACTIVE") activeCount += 1
      if (m.subscriptionStatus === "ACTIVE") paidSubCount += 1
      if (
        m.subscriptionStatus === "DEMO" ||
        m.subscriptionStatus === "EXPIRED"
      ) {
        demoOrExpiringCount += 1
      }
    }

    return {
      total: merchants.length,
      activeCount,
      paidSubCount,
      demoOrExpiringCount,
    }
  }, [merchants])

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = merchants.filter((m) => {
      if (statusFilter !== "ALL" && m.status !== statusFilter) {
        return false
      }
      if (
        subscriptionFilter !== "ALL" &&
        m.subscriptionStatus !== subscriptionFilter
      ) {
        return false
      }
      if (!q) return true

      const phone = m.mobile || m.phone || m.user?.phone || ""
      const email = m.email || m.user?.email || ""

      return (
        m.clinicName?.toLowerCase().includes(q) ||
        m.name?.toLowerCase().includes(q) ||
        phone.toLowerCase().includes(q) ||
        email.toLowerCase().includes(q) ||
        m.subdomain?.toLowerCase().includes(q) ||
        m.domain?.toLowerCase().includes(q) ||
        m.customDomain?.toLowerCase().includes(q) ||
        m.licenseNumber?.toLowerCase().includes(q)
      )
    })

    return [...filtered].sort((a, b) => {
      const aVal =
        sortField === "createdAt"
          ? new Date(a.createdAt || 0).getTime()
          : String(a[sortField] || "").toLowerCase()
      const bVal =
        sortField === "createdAt"
          ? new Date(b.createdAt || 0).getTime()
          : String(b[sortField] || "").toLowerCase()

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [
    merchants,
    searchQuery,
    statusFilter,
    subscriptionFilter,
    sortField,
    sortDirection,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pagedMerchants = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredAndSorted.slice(start, start + pageSize)
  }, [filteredAndSorted, safePage, pageSize])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "ALL" ||
    subscriptionFilter !== "ALL"

  const handleResetFilters = () => {
    setSearchQuery("")
    setStatusFilter("ALL")
    setSubscriptionFilter("ALL")
    setPage(1)
  }

  const handleToggleSort = (field: SortField) => {
    setPage(1)
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const handleOpenCreate = () => {
    setEditingMerchant(null)
    setFormDialogOpen(true)
  }

  const handleOpenEdit = (merchant: MerchantRecord) => {
    setEditingMerchant(merchant)
    setFormDialogOpen(true)
  }

  const handleStatusChange = useCallback(
    async (merchantId: string, newStatus: "ACTIVE" | "INACTIVE" | "BANNED") => {
      try {
        await updateMerchantStatus({
          id: merchantId,
          status: newStatus,
        }).unwrap()
        toast.success(
          t("Merchant status updated to {{status}}", { status: newStatus })
        )
      } catch (err: any) {
        toast.error(
          err?.data?.message || t("Failed to update merchant status")
        )
      }
    },
    [updateMerchantStatus, t]
  )

  const handleConfirmDelete = async () => {
    if (!merchantToDelete) return
    try {
      await deleteMerchant(merchantToDelete._id).unwrap()
      toast.success(t("merchant_deleted_success"))
      if (detailsMerchantId === merchantToDelete._id) {
        setDetailsMerchantId(null)
      }
      setMerchantToDelete(null)
    } catch (err: any) {
      toast.error(err?.data?.message || t("merchant_delete_failed"))
    }
  }

  const statusLabels: Record<string, string> = {
    ALL: t("all_statuses"),
    ACTIVE: t("active"),
    INACTIVE: t("inactive"),
    BANNED: t("banned"),
  }

  const subscriptionLabels: Record<string, string> = {
    ALL: t("all_subscriptions"),
    ACTIVE: t("active"),
    DEMO: t("demo"),
    PENDING: t("pending"),
    EXPIRED: t("expired"),
  }

  return (
    <div className="fadeIn flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            {t("merchant_management_title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("merchant_management_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw data-icon="inline-start" />
            {t("refresh")}
          </Button>
          <Button onClick={handleOpenCreate}>
            <Plus data-icon="inline-start" />
            {t("create_merchant")}
          </Button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("Total Merchants")}
            </CardTitle>
            <Building2 className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total}</div>
            <p className="text-xs text-muted-foreground">
              {t("Registered clinic owners")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("active_merchants")}
            </CardTitle>
            <CheckCircle2 className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("active_merchants_desc")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("Active Subscriptions")}
            </CardTitle>
            <ShieldCheck className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.paidSubCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("Currently active merchant plans")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("demo_and_expired")}
            </CardTitle>
            <Clock className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.demoOrExpiringCount}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("demo_and_expired_desc")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Registry Card */}
      <Card>
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>{t("Registered Clinic Merchants")}</CardTitle>
            <CardDescription>
              {t("merchant_registry_description")}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              className="w-full sm:w-64"
              placeholder={t("Filter by name, clinic, domain...")}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
            />

            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val || "ALL")
                setPage(1)
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue>
                  {statusLabels[statusFilter] || t("all_statuses")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="ALL">{t("all_statuses")}</SelectItem>
                  <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                  <SelectItem value="INACTIVE">{t("inactive")}</SelectItem>
                  <SelectItem value="BANNED">{t("banned")}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              value={subscriptionFilter}
              onValueChange={(val) => {
                setSubscriptionFilter(val || "ALL")
                setPage(1)
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue>
                  {subscriptionLabels[subscriptionFilter] ||
                    t("all_subscriptions")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="ALL">
                    {t("all_subscriptions")}
                  </SelectItem>
                  <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                  <SelectItem value="DEMO">{t("demo")}</SelectItem>
                  <SelectItem value="PENDING">{t("pending")}</SelectItem>
                  <SelectItem value="EXPIRED">{t("expired")}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                {t("reset_filters")}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-14 w-full" />
              ))}
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Building2 />
                </EmptyMedia>
                <EmptyTitle>{t("No merchants found.")}</EmptyTitle>
                <EmptyDescription>
                  {hasActiveFilters
                    ? t("merchant_empty_filtered")
                    : t("merchant_empty_initial")}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                {hasActiveFilters ? (
                  <Button variant="outline" onClick={handleResetFilters}>
                    {t("reset_filters")}
                  </Button>
                ) : (
                  <Button onClick={handleOpenCreate}>
                    <Plus data-icon="inline-start" />
                    {t("create_merchant")}
                  </Button>
                )}
              </EmptyContent>
            </Empty>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleToggleSort("clinicName")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground"
                      >
                        <span>{t("Clinic & Owner")}</span>
                        <ArrowUpDown className="size-3.5" />
                      </button>
                    </TableHead>
                    <TableHead>{t("Tenant Domain")}</TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleToggleSort("subscriptionStatus")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground"
                      >
                        <span>{t("Subscription")}</span>
                        <ArrowUpDown className="size-3.5" />
                      </button>
                    </TableHead>
                    <TableHead>{t("merchant_resources")}</TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleToggleSort("status")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground"
                      >
                        <span>{t("Account Status")}</span>
                        <ArrowUpDown className="size-3.5" />
                      </button>
                    </TableHead>
                    <TableHead className="text-right">{t("Actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedMerchants.map((row) => {
                    const phone =
                      row.mobile || row.phone || row.user?.phone || "-"
                    const initials = (row.clinicName || row.name || "M")
                      .slice(0, 2)
                      .toUpperCase()
                    const planName =
                      typeof row.subscriptionPackage === "object" &&
                      row.subscriptionPackage !== null
                        ? row.subscriptionPackage.planName
                        : null

                    const subBadgeVariant =
                      row.subscriptionStatus === "EXPIRED"
                        ? "destructive"
                        : row.subscriptionStatus === "DEMO" ||
                            row.subscriptionStatus === "PENDING"
                          ? "secondary"
                          : "default"

                    const statusBadgeVariant =
                      row.status === "BANNED"
                        ? "destructive"
                        : row.status === "INACTIVE"
                          ? "secondary"
                          : "default"

                    return (
                      <TableRow key={row._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9">
                              <AvatarFallback className="text-xs font-semibold">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setDetailsMerchantId(row._id)}
                                className="truncate text-left font-semibold text-foreground hover:text-primary hover:underline"
                              >
                                {row.clinicName}
                              </button>
                              <div className="truncate text-xs text-muted-foreground">
                                {row.name} • {phone}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <code className="w-fit rounded bg-muted px-2 py-0.5 font-mono text-xs text-primary">
                              {formatTenantDomain(row)}
                            </code>
                            {row.customDomain && (
                              <span className="font-mono text-xs text-muted-foreground">
                                {row.customDomain}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                              <Badge variant={subBadgeVariant}>
                                {row.subscriptionStatus || "DEMO"}
                              </Badge>
                              {planName && (
                                <span className="text-xs font-medium text-foreground">
                                  {planName}
                                </span>
                              )}
                            </div>
                            {row.subscriptionEndDate && (
                              <span className="text-xs text-muted-foreground">
                                {t("expires")}:{" "}
                                {format(
                                  new Date(row.subscriptionEndDate),
                                  "MMM dd, yyyy"
                                )}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                            <Badge variant="outline">
                              {row.totalClinics ?? 1} {t("clinics")}
                            </Badge>
                            <Badge variant="outline">
                              {row.totalDoctors ?? 0} {t("doctors")}
                            </Badge>
                            <Badge variant="outline">
                              {row.totalPatients ?? 0} {t("patients")}
                            </Badge>
                            <Badge variant="outline">
                              {row.totalStaff ?? 0} {t("staff")}
                            </Badge>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant={statusBadgeVariant}>
                            {row.status || "ACTIVE"}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              onClick={() => setDetailsMerchantId(row._id)}
                              aria-label={t("view_details")}
                            >
                              <Eye />
                            </Button>

                            <DropdownMenu>
                              <DropdownMenuTrigger
                                className={buttonVariants({
                                  variant: "ghost",
                                  size: "icon-sm",
                                })}
                                aria-label={t("Actions")}
                              >
                                <MoreHorizontal />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuGroup>
                                  <DropdownMenuLabel>
                                    {t("merchant_actions")}
                                  </DropdownMenuLabel>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setDetailsMerchantId(row._id)
                                    }
                                  >
                                    <Eye />
                                    <span>{t("view_details_branches")}</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleOpenEdit(row)}
                                  >
                                    <Edit2 />
                                    <span>{t("edit_merchant")}</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => setSubscriptionMerchant(row)}
                                  >
                                    <CreditCard />
                                    <span>{t("manage_subscription")}</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => setPasswordMerchant(row)}
                                  >
                                    <KeyRound />
                                    <span>{t("reset_password")}</span>
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>

                                <DropdownMenuSeparator />

                                <DropdownMenuGroup>
                                  <DropdownMenuLabel>
                                    {t("Change Account Status")}
                                  </DropdownMenuLabel>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleStatusChange(row._id, "ACTIVE")
                                    }
                                    disabled={row.status === "ACTIVE"}
                                  >
                                    <CheckCircle2 />
                                    <span>{t("Set Active")}</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleStatusChange(row._id, "INACTIVE")
                                    }
                                    disabled={row.status === "INACTIVE"}
                                  >
                                    <XCircle />
                                    <span>{t("Set Inactive")}</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() =>
                                      handleStatusChange(row._id, "BANNED")
                                    }
                                    disabled={row.status === "BANNED"}
                                  >
                                    <Ban />
                                    <span>{t("Ban Merchant")}</span>
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>

                                <DropdownMenuSeparator />

                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => setMerchantToDelete(row)}
                                  >
                                    <Trash2 />
                                    <span>{t("delete_merchant")}</span>
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>

              {/* Pagination Footer */}
              <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{t("rows per page")}</span>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(val) => {
                      const next = Number(val)
                      if (Number.isFinite(next) && next > 0) {
                        setPageSize(next)
                        setPage(1)
                      }
                    }}
                  >
                    <SelectTrigger size="sm" className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>
                    {t("page")} {safePage} {t("of")} {totalPages} (
                    {filteredAndSorted.length})
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label={t("previous")}
                    >
                      <ChevronLeft />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      aria-label={t("next")}
                    >
                      <ChevronRight />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Merchant Modal */}
      <MerchantFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        merchant={editingMerchant}
      />

      {/* Subscription Assignment Modal */}
      <MerchantSubscriptionDialog
        open={Boolean(subscriptionMerchant)}
        onOpenChange={(next) => !next && setSubscriptionMerchant(null)}
        merchant={subscriptionMerchant}
      />

      {/* Password Reset Modal */}
      <MerchantPasswordDialog
        open={Boolean(passwordMerchant)}
        onOpenChange={(next) => !next && setPasswordMerchant(null)}
        merchant={passwordMerchant}
      />

      {/* Full Merchant Details & Branch Management Drawer */}
      <MerchantDetailsSheet
        open={Boolean(detailsMerchantId)}
        onOpenChange={(next) => !next && setDetailsMerchantId(null)}
        merchantId={detailsMerchantId}
        onEdit={(m) => handleOpenEdit(m)}
        onManageSubscription={(m) => setSubscriptionMerchant(m)}
        onResetPassword={(m) => setPasswordMerchant(m)}
      />

      {/* Delete Merchant Confirmation */}
      <ConfirmDialog
        open={Boolean(merchantToDelete)}
        onOpenChange={(next) =>
          !next && !isDeleting && setMerchantToDelete(null)
        }
        title={t("confirm_delete_merchant")}
        description={
          merchantToDelete
            ? t("confirm_delete_merchant_desc", {
                clinic: merchantToDelete.clinicName,
              })
            : undefined
        }
        confirmText={t("delete")}
        cancelText={t("cancel")}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default ManageMerchants
