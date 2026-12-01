import { type ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface MobileCardField {
  id?: string
  label: ReactNode
  value: ReactNode
  fullWidth?: boolean
}

interface DataTableMobileCardProps {
  rowNumber: number
  title: ReactNode
  actions?: ReactNode
  fields: MobileCardField[]
}

export function DataTableMobileCard({
  rowNumber,
  title,
  actions,
  fields,
}: DataTableMobileCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
            #{rowNumber}
          </span>
          <div className="min-w-0 truncate text-sm font-semibold text-foreground">
            {title}
          </div>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>

      {fields.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border bg-muted/50 p-3">
          {fields.map((field, index) => (
            <div
              key={field.id ?? index}
              className={cn(
                "flex min-w-0 flex-col gap-1",
                field.fullWidth && "col-span-2"
              )}
            >
              <span className="text-xs text-muted-foreground">
                {field.label}
              </span>
              <div className="min-w-0 break-words text-sm font-medium text-foreground">
                {field.value}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
