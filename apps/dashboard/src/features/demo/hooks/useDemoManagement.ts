import { useCallback, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { type FormInputConfig } from "@/components/common/form/FormInput"
import {
  exportToCsv,
  exportToPdf,
  printTable,
  type ExportColumn,
} from "@/lib/export-utils"
import {
  useCreateDemoItemMutation,
  useDeleteDemoItemMutation,
  useGetDemoItemsQuery,
  useUpdateDemoItemMutation,
  type DemoItem,
} from "@/lib/store/api/services/demo.service"
import {
  DEFAULT_DEMO_VALUES,
  demoFormSchema,
  type DemoFormValues,
} from "../schemas"

export function useDemoManagement() {
  const { t } = useTranslation()
  const { data: items = [], isLoading } = useGetDemoItemsQuery()
  const [createItem, { isLoading: isCreating }] = useCreateDemoItemMutation()
  const [updateItem, { isLoading: isUpdating }] = useUpdateDemoItemMutation()
  const [deleteItem, { isLoading: isDeleting }] = useDeleteDemoItemMutation()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<DemoItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<DemoItem | null>(null)

  const form = useForm<DemoFormValues>({
    resolver: zodResolver(demoFormSchema),
    defaultValues: DEFAULT_DEMO_VALUES,
  })

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false
      }
      return true
    })
  }, [items, statusFilter])

  const exportableItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return filteredItems
    return filteredItems.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    )
  }, [filteredItems, search])

  const exportColumns = useMemo<ExportColumn<DemoItem>[]>(
    () => [
      { header: "#", accessor: (_row, index) => index + 1 },
      { header: t("title"), accessor: (row) => row.title },
      {
        header: t("description"),
        accessor: (row) => row.description || "—",
      },
      {
        header: t("status"),
        accessor: (row) =>
          row.status === "ACTIVE" ? t("active") : t("inactive"),
      },
    ],
    [t]
  )

  const formFields = useMemo<FormInputConfig[]>(
    () => [
      {
        name: "title",
        label: t("title"),
        type: "text",
        placeholder: t("enter_title"),
        required: true,
        className: "sm:col-span-2",
      },
      {
        name: "description",
        label: t("description"),
        type: "textarea",
        placeholder: t("enter_description"),
        className: "sm:col-span-2",
      },
      {
        name: "status",
        label: t("status"),
        type: "select",
        placeholder: t("select_status"),
        required: true,
        className: "sm:col-span-2",
        options: [
          { label: t("active"), value: "ACTIVE" },
          { label: t("inactive"), value: "INACTIVE" },
        ],
      },
    ],
    [t]
  )

  const openCreateDialog = useCallback(() => {
    setEditingItem(null)
    form.reset(DEFAULT_DEMO_VALUES)
    setDialogOpen(true)
  }, [form])

  const openEditDialog = useCallback(
    (item: DemoItem) => {
      setEditingItem(item)
      form.reset({
        title: item.title,
        description: item.description || "",
        status: item.status || "ACTIVE",
      })
      setDialogOpen(true)
    },
    [form]
  )

  const handleSubmit = async (values: DemoFormValues) => {
    try {
      if (editingItem) {
        await updateItem({ id: editingItem._id, body: values }).unwrap()
        toast.success(t("demo_updated"))
      } else {
        await createItem(values).unwrap()
        toast.success(t("demo_created"))
      }
      setDialogOpen(false)
      form.reset(DEFAULT_DEMO_VALUES)
    } catch (err: any) {
      toast.error(err?.data?.message || t("something_went_wrong"))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingItem) return
    try {
      await deleteItem(deletingItem._id).unwrap()
      toast.success(t("demo_deleted"))
      setDeletingItem(null)
    } catch (err: any) {
      toast.error(err?.data?.message || t("something_went_wrong"))
    }
  }

  const handleExportCsv = useCallback(() => {
    const ok = exportToCsv(exportableItems, exportColumns, "demo-items")
    if (!ok) {
      toast.error(t("nothing_to_export"))
      return
    }
    toast.success(t("exported_successfully"))
  }, [exportableItems, exportColumns, t])

  const handleExportPdf = useCallback(async () => {
    const ok = await exportToPdf(
      exportableItems,
      exportColumns,
      t("demo_items"),
      "demo-items"
    )
    if (!ok) {
      toast.error(t("nothing_to_export"))
      return
    }
    toast.success(t("pdf_exported_successfully"))
  }, [exportableItems, exportColumns, t])

  const handlePrint = useCallback(() => {
    const ok = printTable(exportableItems, exportColumns, t("demo_items"))
    if (!ok) {
      toast.error(t("nothing_to_print"))
    }
  }, [exportableItems, exportColumns, t])

  const handleResetFilters = useCallback(() => {
    setStatusFilter("ALL")
  }, [])

  return {
    items: filteredItems,
    isLoading,
    isSaving: isCreating || isUpdating,
    isDeleting,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    activeFilterCount: statusFilter === "ALL" ? 0 : 1,
    dialogOpen,
    editingItem,
    deletingItem,
    form,
    formFields,
    setDialogOpen,
    setDeletingItem,
    openCreateDialog,
    openEditDialog,
    handleSubmit,
    handleConfirmDelete,
    handleExportCsv,
    handleExportPdf,
    handlePrint,
    handleResetFilters,
  }
}
