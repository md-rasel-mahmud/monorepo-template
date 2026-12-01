import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { type DataTableSortState } from "@/components/common/table"
import { Gender } from "@/enums/gender.enums"
import { UserStatus } from "@/enums/status.enum"
import {
  useCreatePlatformAdminMutation,
  useCreateUserMutation,
  useDeletePlatformAdminMutation,
  useDeleteUserMutation,
  useGetPlatformAdminsQuery,
  useGetUsersQuery,
  useUpdateAdminStatusMutation,
  useUpdatePlatformAdminMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
  type CreateAccountPayload,
  type ManagedAccount,
  type UpdateAccountPayload,
} from "@/lib/store/api/services/user.service"
import {
  createAccountSchema,
  DEFAULT_ACCOUNT_FORM_VALUES,
  editAccountSchema,
  type AccountFormValues,
} from "../schemas"
import { buildAccountFormFields } from "../config"

export type AccountEntityType = "admin" | "user"

export function useAccountManagement(entityType: AccountEntityType) {
  const { t } = useTranslation()
  const isAdminEntity = entityType === "admin"

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [sortState, setSortState] = useState<DataTableSortState | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<ManagedAccount | null>(
    null
  )
  const [deletingAccount, setDeletingAccount] = useState<ManagedAccount | null>(
    null
  )
  const [statusTarget, setStatusTarget] = useState<{
    account: ManagedAccount
    nextStatus: UserStatus
  } | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const queryParams = useMemo(
    () => ({
      page,
      limit: pageSize,
      search: debouncedSearch,
      status: statusFilter,
      sortBy: sortState?.columnId,
      sortOrder: sortState?.direction,
    }),
    [page, pageSize, debouncedSearch, statusFilter, sortState]
  )

  const adminsQuery = useGetPlatformAdminsQuery(queryParams, {
    skip: !isAdminEntity,
  })
  const usersQuery = useGetUsersQuery(queryParams, {
    skip: isAdminEntity,
  })

  const [createAdmin, { isLoading: isCreatingAdmin }] =
    useCreatePlatformAdminMutation()
  const [updateAdmin, { isLoading: isUpdatingAdmin }] =
    useUpdatePlatformAdminMutation()
  const [updateAdminStatus, { isLoading: isUpdatingAdminStatus }] =
    useUpdateAdminStatusMutation()
  const [deleteAdmin, { isLoading: isDeletingAdmin }] =
    useDeletePlatformAdminMutation()

  const [createUser, { isLoading: isCreatingUser }] = useCreateUserMutation()
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateUserMutation()
  const [updateUserStatus, { isLoading: isUpdatingUserStatus }] =
    useUpdateUserStatusMutation()
  const [deleteUser, { isLoading: isDeletingUser }] = useDeleteUserMutation()

  const activeQuery = isAdminEntity ? adminsQuery : usersQuery
  const accounts = activeQuery.data?.items ?? []
  const meta = activeQuery.data?.meta ?? {
    page,
    limit: pageSize,
    total: 0,
    totalPages: 1,
  }
  const stats = activeQuery.data?.stats ?? {
    total: 0,
    active: 0,
    inactive: 0,
    banned: 0,
  }

  const form = useForm<AccountFormValues>({
    resolver: zodResolver(
      editingAccount ? editAccountSchema : createAccountSchema
    ),
    defaultValues: DEFAULT_ACCOUNT_FORM_VALUES,
  })

  const formFields = useMemo(
    () => buildAccountFormFields(t, Boolean(editingAccount)),
    [t, editingAccount]
  )

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value)
    setPage(1)
  }

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize)
    setPage(1)
  }

  const handleSortChange = (nextSort: DataTableSortState | null) => {
    setSortState(nextSort)
    setPage(1)
  }

  const openCreateDialog = () => {
    setEditingAccount(null)
    form.reset(DEFAULT_ACCOUNT_FORM_VALUES)
    setDialogOpen(true)
  }

  const openEditDialog = (account: ManagedAccount) => {
    setEditingAccount(account)
    const normalizedStatus =
      account.status === UserStatus.BANNED
        ? UserStatus.BANNED
        : account.status === UserStatus.INACTIVE
          ? UserStatus.INACTIVE
          : UserStatus.ACTIVE

    form.reset({
      name: account.name || "",
      phone: account.phone || "",
      email: account.email || "",
      gender: (account.gender as Gender) || Gender.MALE,
      address: account.address || "",
      status: normalizedStatus,
      password: "",
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (values: AccountFormValues) => {
    try {
      if (editingAccount) {
        const payload: UpdateAccountPayload = {
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email?.trim() || undefined,
          gender: values.gender,
          address: values.address?.trim() || undefined,
          status: values.status,
          password: values.password?.trim() || undefined,
        }
        if (isAdminEntity) {
          await updateAdmin({ id: editingAccount._id, body: payload }).unwrap()
        } else {
          await updateUser({ id: editingAccount._id, body: payload }).unwrap()
        }
        toast.success(isAdminEntity ? t("admin_updated") : t("user_updated"))
      } else {
        const payload: CreateAccountPayload = {
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email?.trim() || undefined,
          gender: values.gender,
          address: values.address?.trim() || undefined,
          status: values.status,
          password: values.password || "",
        }
        if (isAdminEntity) {
          await createAdmin(payload).unwrap()
        } else {
          await createUser(payload).unwrap()
        }
        toast.success(isAdminEntity ? t("admin_created") : t("user_created"))
      }
      setDialogOpen(false)
      form.reset(DEFAULT_ACCOUNT_FORM_VALUES)
    } catch (err: any) {
      toast.error(err?.data?.message || t("something_went_wrong"))
    }
  }

  const handleConfirmStatusChange = async () => {
    if (!statusTarget) return
    try {
      if (isAdminEntity) {
        await updateAdminStatus({
          id: statusTarget.account._id,
          status: statusTarget.nextStatus,
        }).unwrap()
      } else {
        await updateUserStatus({
          id: statusTarget.account._id,
          status: statusTarget.nextStatus,
        }).unwrap()
      }
      toast.success(t("status_updated"))
      setStatusTarget(null)
    } catch (err: any) {
      toast.error(err?.data?.message || t("something_went_wrong"))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingAccount) return
    try {
      if (isAdminEntity) {
        await deleteAdmin(deletingAccount._id).unwrap()
      } else {
        await deleteUser(deletingAccount._id).unwrap()
      }
      toast.success(isAdminEntity ? t("admin_deleted") : t("user_deleted"))
      setDeletingAccount(null)
    } catch (err: any) {
      toast.error(err?.data?.message || t("something_went_wrong"))
    }
  }

  return {
    isAdminEntity,
    accounts,
    meta,
    stats,
    isLoading: activeQuery.isLoading || activeQuery.isFetching,
    isSaving: isAdminEntity
      ? isCreatingAdmin || isUpdatingAdmin
      : isCreatingUser || isUpdatingUser,
    isUpdatingStatus: isAdminEntity
      ? isUpdatingAdminStatus
      : isUpdatingUserStatus,
    isDeleting: isAdminEntity ? isDeletingAdmin : isDeletingUser,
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
  }
}
