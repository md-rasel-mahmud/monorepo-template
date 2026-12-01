"use client"
import {
  FormInput,
  type FormInputConfig,
} from "@/components/common/form/FormInput"
import { Button } from "@repo/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/dialog"
import { Loader2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import {
  type Control,
  type FieldValues,
  type SubmitHandler,
  type UseFormHandleSubmit,
} from "react-hook-form"

type FormModalProps<TFieldValues extends FieldValues = FieldValues> = {
  control: Control<TFieldValues>
  formData: FormInputConfig[]
  inputSize?: "sm" | "md" | "lg"
  isAddDialogOpen: boolean
  setIsAddDialogOpen: (open: boolean) => void
  formSubmitHandler: SubmitHandler<TFieldValues>
  handleSubmit: UseFormHandleSubmit<TFieldValues>
  submitText?: string
  title: string
  description?: string
  isLoading?: boolean
  dialogContentClassName?: string
  inputParentClassName?: string
}

function FormModal<TFieldValues extends FieldValues = FieldValues>({
  title = "",
  description,
  control,
  formData,
  inputSize = "sm",
  isAddDialogOpen,
  setIsAddDialogOpen,
  handleSubmit,
  formSubmitHandler,
  submitText,
  isLoading = false,
  dialogContentClassName = "",
  inputParentClassName = "",
}: FormModalProps<TFieldValues>) {
  const { t } = useTranslation()

  return (
    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
      <DialogContent
        className={cn(
          "max-h-[90vh] overflow-x-hidden sm:max-w-2xl",
          dialogContentClassName
        )}
      >
        <form
          onSubmit={handleSubmit(formSubmitHandler)}
          className="flex max-h-[82vh] flex-col overflow-hidden"
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>

            {description && (
              <DialogDescription className="text-xs">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>

          <div
            className={cn(
              "my-6 grid min-h-0 grid-cols-1 gap-4 overflow-x-hidden overflow-y-auto pr-1 sm:grid-cols-2",
              inputParentClassName
            )}
          >
            <FormInput
              control={control}
              formData={formData}
              size={inputSize}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              type="button"
              disabled={isLoading}
              onClick={() => setIsAddDialogOpen(false)}
            >
              {t("cancel")}
            </Button>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("saving")}
                </span>
              ) : (
                submitText || t("save")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default FormModal
