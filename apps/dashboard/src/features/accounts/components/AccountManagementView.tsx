import React, { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Ban, CheckCircle2, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@repo/ui/badge"
import { Button } from "@repo/ui/button"
import { Card, CardContent } from "@repo/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/dropdown-menu"
import { Label } from "@repo/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/select"
import { ConfirmDialog } from "@/components/common/dialog/ConfirmDialog"
import FormModal from "@/components/common/form/FormModal"
import {
  DataTableMobileCard,
  ServerDataTable,
  type DataTableColumn,
} from "@/components/common/table"
import { UserStatus } from "@/enums/status.enum"
import { type ManagedAccount } from "@/lib/store/api/services/user.service"
import {
  useAccountManagement,
  type AccountEntityType,
} from "../hooks/useAccountManagement"

interface AccountManagementViewProps {
  entityType: AccountEntityType
}

export const AccountManagementView: React.FC<AccountManagementViewProps> = ({
  entityType,
}) => {
  const { t } = useTranslation()
  const {
    isAdminEntity,
    accounts,
    meta,
    isLoading,
    isSaving,
    isUpdatingStatus,
    isDeleting,
    page,
    pageSize,
    search,
    statusFilter,
    sortState,
    dialogOpen,
    editingAccount,
    deletingAccount,
    statusTarget,
    form,
    formFields,
    setPage,
    setDialogOpen,
    setDeletingAccount,
    setStatusTarget,
    handleSearchChange,
    handleStatusFilterChange,
    handlePageSizeChange,
    handleSortChange,
    openCreateDialog,
    openEditDialog,
    handleSubmit,
    handleConfirmStatusChange,
    handleConfirmDelete,
  } = useAccountManagement(entityType)

  const addButtonLabel = isAdminEntity ? t("add_admin") : t("add_user")

  const renderStatusBadge = (status: UserStatus) => {
    if (status === UserStatus.BANNED) {
      return <Badge variant="destructive">{t("banned")}</Badge>
    }
    if (status === UserStatus.INACTIVE) {
      return <Badge variant="secondary">{t("inactive")}</Badge>
    }
    return <Badge variant="default">{t("active")}</Badge>
  }

  const columns = useMemo<DataTableColumn<ManagedAccount>[]>(
    () => [
      {
        id: "name",
        header: t("full name"),
        sortable: true,
        cell: (row) => <span className="font-medium">{row.name || "—"}</span>,
      },
      {
        id: "phone",
        header: t("phone"),
        sortable: true,
        cell: (row) => row.phone,
      },
      {
        id: "email",
        header: t("email"),
        sortable: true,
        cell: (row) => (
          <span className="text-muted-foreground">{row.email || "—"}</span>
        ),
      },
      {
        id: "status",
        header: t("status"),
        sortable: true,
        cell: (row) => renderStatusBadge(row.status),
      },
      {
        id: "actions",
        header: t("actions"),
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => {
          const isActive = row.status === UserStatus.ACTIVE
          return (
            <div className="flex justify-end gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={isUpdatingStatus}
                onClick={() =>
                  setStatusTarget({
                    account: row,
                    nextStatus: isActive
                      ? UserStatus.BANNED
                      : UserStatus.ACTIVE,
                  })
                }
              >
                {isActive ? (
                  <>
                    <Ban
                      data-icon="inline-start"
                      className="text-destructive"
                    />
                    {t("ban")}
                  </>
                ) : (
                  <>
                    <CheckCircle2
                      data-icon="inline-start"
                      className="text-emerald-600"
                    />
                    {t("activate")}
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => openEditDialog(row)}
                aria-label={t("edit")}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-destructive"
                onClick={() => setDeletingAccount(row)}
                aria-label={t("delete")}
              >
                <Trash2 />
              </Button>
            </div>
          )
        },
      },
    ],
    [t, isUpdatingStatus, openEditDialog, setDeletingAccount, setStatusTarget]
  )

  return (
    <div className="fadeIn flex flex-col gap-6">
      <Card>
        <CardContent className="pt-6">
          <ServerDataTable
            title={isAdminEntity ? t("admin_management") : t("user_management")}
            description={
              isAdminEntity
                ? t("admin_management_subtitle")
                : t("user_management_subtitle")
            }
            data={accounts}
            columns={columns}
            getRowId={(row) => row._id}
            page={page}
            pageSize={pageSize}
            total={meta.total}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            isLoading={isLoading}
            emptyMessage={t("no_data")}
            searchValue={search}
            onSearchChange={handleSearchChange}
            searchPlaceholder={t("search_accounts_placeholder")}
            sortState={sortState}
            onSortChange={handleSortChange}
            onAdd={openCreateDialog}
            addLabel={addButtonLabel}
            filterTitle={t("filter")}
            filterDescription={
              isAdminEntity ? t("admins_list_desc") : t("users_list_desc")
            }
            activeFilterCount={statusFilter === "ALL" ? 0 : 1}
            onResetFilters={() => handleStatusFilterChange("ALL")}
            filterContent={
              <div className="flex flex-col gap-2">
                <Label>{t("status")}</Label>
                <Select
                  value={statusFilter}
                  onValueChange={(val) => handleStatusFilterChange(String(val))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {statusFilter === "ALL"
                        ? t("all_statuses")
                        : statusFilter === UserStatus.ACTIVE
                          ? t("active")
                          : statusFilter === UserStatus.INACTIVE
                            ? t("inactive")
                            : t("banned")}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="ALL">{t("all_statuses")}</SelectItem>
                      <SelectItem value={UserStatus.ACTIVE}>
                        {t("active")}
                      </SelectItem>
                      <SelectItem value={UserStatus.INACTIVE}>
                        {t("inactive")}
                      </SelectItem>
                      <SelectItem value={UserStatus.BANNED}>
                        {t("banned")}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            }
            renderMobileCard={(row, rowNumber) => {
              const isActive = row.status === UserStatus.ACTIVE
              return (
                <DataTableMobileCard
                  rowNumber={rowNumber}
                  title={row.name || row.phone}
                  actions={
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t("actions")}
                          />
                        }
                      >
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuItem onClick={() => openEditDialog(row)}>
                            <Pencil />
                            {t("edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={isUpdatingStatus}
                            onClick={() =>
                              setStatusTarget({
                                account: row,
                                nextStatus: isActive
                                  ? UserStatus.BANNED
                                  : UserStatus.ACTIVE,
                              })
                            }
                          >
                            {isActive ? <Ban /> : <CheckCircle2 />}
                            {isActive ? t("ban") : t("activate")}
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeletingAccount(row)}
                          >
                            <Trash2 />
                            {t("delete")}
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  }
                  fields={[
                    { label: t("phone"), value: row.phone },
                    {
                      label: t("email"),
                      value: (
                        <span className="text-muted-foreground">
                          {row.email || "—"}
                        </span>
                      ),
                    },
                    {
                      label: t("status"),
                      value: renderStatusBadge(row.status),
                      fullWidth: true,
                    },
                  ]}
                />
              )
            }}
          />
        </CardContent>
      </Card>

      <FormModal
        title={
          editingAccount
            ? isAdminEntity
              ? t("edit_admin")
              : t("edit_user")
            : addButtonLabel
        }
        description={
          isAdminEntity
            ? t("admin_dialog_description")
            : t("user_dialog_description")
        }
        control={form.control}
        formData={formFields}
        isAddDialogOpen={dialogOpen}
        setIsAddDialogOpen={setDialogOpen}
        handleSubmit={form.handleSubmit}
        formSubmitHandler={handleSubmit}
        submitText={t("save")}
        isLoading={isSaving}
        dialogContentClassName="sm:max-w-lg"
      />

      <ConfirmDialog
        open={!!statusTarget}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.nextStatus === UserStatus.BANNED
            ? t("confirm_ban_title")
            : t("confirm_activate_title")
        }
        description={
          statusTarget?.nextStatus === UserStatus.BANNED
            ? t("confirm_ban_description", {
                name: statusTarget?.account.name || statusTarget?.account.phone,
              })
            : t("confirm_activate_description", {
                name: statusTarget?.account.name || statusTarget?.account.phone,
              })
        }
        confirmText={
          statusTarget?.nextStatus === UserStatus.BANNED
            ? t("ban")
            : t("activate")
        }
        cancelText={t("cancel")}
        variant={
          statusTarget?.nextStatus === UserStatus.BANNED
            ? "destructive"
            : "default"
        }
        isLoading={isUpdatingStatus}
        onConfirm={handleConfirmStatusChange}
      />

      <ConfirmDialog
        open={!!deletingAccount}
        onOpenChange={(open) => !open && setDeletingAccount(null)}
        title={
          isAdminEntity
            ? t("confirm_delete_admin_title")
            : t("confirm_delete_user_title")
        }
        description={t("confirm_delete_account_description", {
          name: deletingAccount?.name || deletingAccount?.phone || "",
        })}
        confirmText={t("delete")}
        cancelText={t("cancel")}
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
