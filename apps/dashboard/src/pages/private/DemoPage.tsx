import React, { useState } from "react"
import { useTranslation } from "react-i18next"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react"
import { Button } from "@repo/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Badge } from "@repo/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/dialog"
import { Input } from "@repo/ui/input"
import { Label } from "@repo/ui/label"
import { Textarea } from "@repo/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/table"
import { ConfirmDialog } from "@/components/common/dialog/ConfirmDialog"
import {
  useCreateDemoItemMutation,
  useDeleteDemoItemMutation,
  useGetDemoItemsQuery,
  useUpdateDemoItemMutation,
  type DemoItem,
} from "@/lib/store/api/services/demo.service"

const demoFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
})

type DemoFormValues = z.infer<typeof demoFormSchema>

const DEFAULT_VALUES: DemoFormValues = {
  title: "",
  description: "",
  status: "ACTIVE",
}

const DemoPage: React.FC = () => {
  const { t } = useTranslation()
  const { data: items = [], isLoading } = useGetDemoItemsQuery()
  const [createItem, { isLoading: isCreating }] = useCreateDemoItemMutation()
  const [updateItem, { isLoading: isUpdating }] = useUpdateDemoItemMutation()
  const [deleteItem, { isLoading: isDeleting }] = useDeleteDemoItemMutation()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<DemoItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<DemoItem | null>(null)

  const form = useForm<DemoFormValues>({
    resolver: zodResolver(demoFormSchema),
    defaultValues: DEFAULT_VALUES,
  })

  const openCreateDialog = () => {
    setEditingItem(null)
    form.reset(DEFAULT_VALUES)
    setDialogOpen(true)
  }

  const openEditDialog = (item: DemoItem) => {
    setEditingItem(item)
    form.reset({
      title: item.title,
      description: item.description || "",
      status: item.status || "ACTIVE",
    })
    setDialogOpen(true)
  }

  const onSubmit = async (values: DemoFormValues) => {
    try {
      if (editingItem) {
        await updateItem({ id: editingItem._id, body: values }).unwrap()
        toast.success(t("demo_updated"))
      } else {
        await createItem(values).unwrap()
        toast.success(t("demo_created"))
      }
      setDialogOpen(false)
      form.reset(DEFAULT_VALUES)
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

  const isSaving = isCreating || isUpdating

  return (
    <div className="fadeIn space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {t("demo_module")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("demo_module_subtitle")}
          </p>
        </div>

        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          {t("add_demo_item")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("demo_items")}</CardTitle>
          <CardDescription>{t("demo_items_list_desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
              {t("no_data")}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("title")}</TableHead>
                  <TableHead>{t("description")}</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  <TableHead className="text-right">{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.description || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "ACTIVE" ? "default" : "secondary"
                        }
                      >
                        {item.status === "ACTIVE"
                          ? t("active")
                          : t("inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(item)}
                          aria-label={t("edit")}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => setDeletingItem(item)}
                          aria-label={t("delete")}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? t("edit_demo_item") : t("add_demo_item")}
            </DialogTitle>
            <DialogDescription>
              {t("demo_dialog_description")}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="demo-title">{t("title")} *</Label>
              <Input
                id="demo-title"
                placeholder={t("enter_title")}
                {...form.register("title")}
              />
              {form.formState.errors.title && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="demo-description">{t("description")}</Label>
              <Textarea
                id="demo-description"
                placeholder={t("enter_description")}
                {...form.register("description")}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("status")}</Label>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("select_status")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                      <SelectItem value="INACTIVE">{t("inactive")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? t("saving") : t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deletingItem}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null)
        }}
        title={t("confirm_delete_title")}
        description={t("confirm_delete_description")}
        confirmText={t("delete")}
        cancelText={t("cancel")}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default DemoPage
