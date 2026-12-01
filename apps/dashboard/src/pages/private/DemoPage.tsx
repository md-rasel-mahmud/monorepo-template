import React, { useMemo } from "react"
import { useTranslation } from "react-i18next"
import {
  Download,
  MoreHorizontal,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react"
import { IconFileTypeCsv, IconFileTypePdf } from "@tabler/icons-react"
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
import { APP_CONFIG } from "@/config/app.config"
import { ConfirmDialog } from "@/components/common/dialog/ConfirmDialog"
import FormModal from "@/components/common/form/FormModal"
import {
  ClientDataTable,
  DataTableMobileCard,
  type DataTableColumn,
} from "@/components/common/table"
import { useDemoManagement } from "@/features/demo"
import { type DemoItem } from "@/lib/store/api/services/demo.service"

const DemoPage: React.FC = () => {
  const { t } = useTranslation()
  const {
    items,
    isLoading,
    isSaving,
    isDeleting,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    activeFilterCount,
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
  } = useDemoManagement()

  const columns = useMemo<DataTableColumn<DemoItem>[]>(
    () => [
      {
        id: "title",
        header: t("title"),
        sortable: true,
        sortValue: (row) => row.title,
        cell: (row) => <span className="font-medium">{row.title}</span>,
      },
      {
        id: "description",
        header: t("description"),
        cell: (row) => (
          <span className="text-muted-foreground">
            {row.description || "—"}
          </span>
        ),
      },
      {
        id: "status",
        header: t("status"),
        sortable: true,
        sortValue: (row) => row.status,
        cell: (row) => (
          <Badge variant={row.status === "ACTIVE" ? "default" : "secondary"}>
            {row.status === "ACTIVE" ? t("active") : t("inactive")}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: t("actions"),
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => (
          <div className="flex justify-end gap-1.5">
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
              onClick={() => setDeletingItem(row)}
              aria-label={t("delete")}
            >
              <Trash2 />
            </Button>
          </div>
        ),
      },
    ],
    [t, openEditDialog, setDeletingItem]
  )

  return (
    <div className="fadeIn flex flex-col gap-6">
      <Card>
        <CardContent className="pt-6">
          <ClientDataTable
            title={t("demo_module")}
            description={t("demo_module_subtitle", {
              appName: APP_CONFIG.appName,
            })}
            data={items}
            columns={columns}
            getRowId={(row) => row._id}
            isLoading={isLoading}
            emptyMessage={t("no_data")}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder={t("search")}
            searchKeys={[(row) => row.title, (row) => row.description]}
            onAdd={openCreateDialog}
            addLabel={t("add_demo_item")}
            filterTitle={t("filter")}
            filterDescription={t("filter_demo_items_desc")}
            activeFilterCount={activeFilterCount}
            onResetFilters={handleResetFilters}
            filterContent={
              <div className="flex flex-col gap-2">
                <Label>{t("status")}</Label>
                <Select
                  value={statusFilter}
                  onValueChange={(val) => setStatusFilter(String(val))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {statusFilter === "ALL"
                        ? t("all_statuses")
                        : statusFilter === "ACTIVE"
                          ? t("active")
                          : t("inactive")}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="ALL">{t("all_statuses")}</SelectItem>
                      <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                      <SelectItem value="INACTIVE">{t("inactive")}</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            }
            actions={
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={t("download")}
                        title={t("download")}
                      />
                    }
                  >
                    <Download className="size-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={handleExportCsv}>
                        <IconFileTypeCsv />
                        {t("export_csv")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => void handleExportPdf()}>
                        <IconFileTypePdf />
                        {t("export_pdf")}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handlePrint}
                  aria-label={t("print")}
                  title={t("print")}
                >
                  <Printer className="size-3.5" />
                </Button>
              </>
            }
            renderMobileCard={(row, rowNumber) => (
              <DataTableMobileCard
                rowNumber={rowNumber}
                title={row.title}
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
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeletingItem(row)}
                        >
                          <Trash2 />
                          {t("delete")}
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                }
                fields={[
                  {
                    label: t("description"),
                    value: (
                      <span className="text-muted-foreground">
                        {row.description || "—"}
                      </span>
                    ),
                    fullWidth: true,
                  },
                  {
                    label: t("status"),
                    value: (
                      <Badge
                        variant={
                          row.status === "ACTIVE" ? "default" : "secondary"
                        }
                      >
                        {row.status === "ACTIVE" ? t("active") : t("inactive")}
                      </Badge>
                    ),
                  },
                ]}
              />
            )}
          />
        </CardContent>
      </Card>

      <FormModal
        title={editingItem ? t("edit_demo_item") : t("add_demo_item")}
        description={t("demo_dialog_description")}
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
        open={!!deletingItem}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        title={t("confirm_delete_title")}
        description={t("confirm_delete_description")}
        confirmText={t("delete")}
        cancelText={t("cancel")}
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default DemoPage
