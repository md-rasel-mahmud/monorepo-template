import { type ReactNode, useState } from "react"
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react"
import { useTranslation } from "react-i18next"

import { Button } from "@repo/ui/button"
import { Input } from "@repo/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/table"
import { cn } from "@/lib/utils"

import { DataTableMobileCard } from "./DataTableMobileCard"
import { type DataTableColumn, type DataTableSortState } from "./types"

type ServerDataTableProps<TData> = {
  data: TData[]
  columns: DataTableColumn<TData>[]
  getRowId: (row: TData, index: number) => string
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: number[]
  emptyMessage?: string
  isLoading?: boolean
  className?: string
  title?: ReactNode
  description?: ReactNode
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  sortState?: DataTableSortState | null
  onSortChange?: (nextSort: DataTableSortState | null) => void
  onAdd?: () => void
  addLabel?: string
  actions?: ReactNode
  filterContent?: ReactNode
  filterTitle?: string
  filterDescription?: string
  activeFilterCount?: number
  onResetFilters?: () => void
  renderMobileCard?: (row: TData, rowNumber: number) => ReactNode
}

export function ServerDataTable<TData>({
  data,
  columns,
  getRowId,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  emptyMessage = "No data found.",
  isLoading = false,
  className,
  title,
  description,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  sortState,
  onSortChange,
  onAdd,
  addLabel,
  actions,
  filterContent,
  filterTitle,
  filterDescription,
  activeFilterCount = 0,
  onResetFilters,
  renderMobileCard,
}: ServerDataTableProps<TData>) {
  const { t } = useTranslation()
  const [filterOpen, setFilterOpen] = useState(false)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const from = (safePage - 1) * pageSize + (data.length ? 1 : 0)
  const to = (safePage - 1) * pageSize + data.length

  const toggleSort = (columnId: string, isSortable?: boolean) => {
    if (!onSortChange || !isSortable) {
      return
    }

    if (!sortState || sortState.columnId !== columnId) {
      onSortChange({ columnId, direction: "asc" })
      return
    }

    if (sortState.direction === "asc") {
      onSortChange({ columnId, direction: "desc" })
      return
    }

    onSortChange(null)
  }

  const renderFallbackMobileCard = (row: TData, rowNumber: number) => {
    const primaryColumn = columns[0]
    const actionsColumn = columns.find((col) => col.id === "actions")
    const detailColumns = columns.filter(
      (col, idx) => idx !== 0 && col.id !== "actions"
    )

    return (
      <DataTableMobileCard
        rowNumber={rowNumber}
        title={primaryColumn ? primaryColumn.cell(row) : `#${rowNumber}`}
        actions={actionsColumn ? actionsColumn.cell(row) : undefined}
        fields={detailColumns.map((col) => ({
          label: col.header,
          value: col.cell(row),
        }))}
      />
    )
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-0.5">
          {title ? (
            <h2 className="text-base leading-snug font-semibold">{title}</h2>
          ) : null}
          {description ? (
            <p className="hidden text-sm text-muted-foreground sm:block">
              {description}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {onSearchChange ? (
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchValue ?? ""}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                className="pl-8"
              />
            </div>
          ) : null}

          <div className="flex shrink-0 items-center gap-1.5">
            {onAdd ? (
              <Button
                type="button"
                size="default"
                className="w-8 px-0 sm:w-auto sm:px-3"
                onClick={onAdd}
                aria-label={addLabel || t("add")}
              >
                <Plus className="size-3.5" />
                <span className="hidden leading-none sm:inline">
                  {addLabel || t("add")}
                </span>
              </Button>
            ) : null}

            {filterContent ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="relative"
                onClick={() => setFilterOpen(true)}
                aria-label={t("filter")}
              >
                <SlidersHorizontal className="size-3.5" />
                {activeFilterCount > 0 ? (
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                ) : null}
              </Button>
            ) : null}

            {actions}
          </div>
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-xl border bg-background md:block">
        <Table>
          <TableHeader className="bg-muted/75">
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(
                    "h-10 text-xs font-medium text-muted-foreground",
                    column.headerClassName
                  )}
                >
                  {column.sortable && onSortChange ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="-ml-2 h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                      onClick={() => toggleSort(column.id, column.sortable)}
                    >
                      <span className="leading-none">{column.header}</span>
                      <ArrowUpDown className="size-3.5 opacity-60" />
                    </Button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  className="h-24 text-center"
                  colSpan={columns.length}
                >
                  <div className="flex items-center justify-center">
                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                  </div>
                </TableCell>
              </TableRow>
            ) : data.length ? (
              data.map((row, index) => (
                <TableRow key={getRowId(row, index)}>
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.className}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="h-24 text-center text-muted-foreground"
                  colSpan={columns.length}
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {isLoading ? (
          <div className="flex h-24 items-center justify-center rounded-xl border bg-background">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : data.length ? (
          data.map((row, index) => {
            const rowNumber = (safePage - 1) * pageSize + index + 1
            return (
              <div key={getRowId(row, index)}>
                {renderMobileCard
                  ? renderMobileCard(row, rowNumber)
                  : renderFallbackMobileCard(row, rowNumber)}
              </div>
            )
          })
        ) : (
          <div className="flex h-24 items-center justify-center rounded-xl border bg-background text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
        <p className="whitespace-nowrap text-muted-foreground tabular-nums">
          <span className="hidden sm:inline">
            {t("showing range of total", { from, to, total })}
          </span>
          <span className="sm:hidden">
            {from}-{to} / {total}
          </span>
        </p>

        <div className="flex items-center gap-2 sm:gap-4">
          {onPageSizeChange ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="hidden sm:inline">{t("rows per page")}</span>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => onPageSizeChange(Number(value))}
              >
                <SelectTrigger className="w-16 sm:w-20">
                  <SelectValue>{pageSize}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {pageSizeOptions.map((option) => (
                      <SelectItem key={option} value={String(option)}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="default"
              className="h-7 w-7 px-0 sm:h-8 sm:w-auto sm:px-2.5"
              onClick={() => onPageChange(Math.max(safePage - 1, 1))}
              disabled={safePage <= 1 || isLoading}
              aria-label={t("previous")}
            >
              <ChevronLeft className="size-3.5" />
              <span className="hidden leading-none sm:inline">
                {t("previous")}
              </span>
            </Button>
            <span className="whitespace-nowrap text-muted-foreground tabular-nums">
              <span className="hidden sm:inline">
                {t("page x of y", { page: safePage, totalPages })}
              </span>
              <span className="sm:hidden">
                {safePage}/{totalPages}
              </span>
            </span>
            <Button
              type="button"
              variant="outline"
              size="default"
              className="h-7 w-7 px-0 sm:h-8 sm:w-auto sm:px-2.5"
              onClick={() => onPageChange(Math.min(safePage + 1, totalPages))}
              disabled={safePage >= totalPages || isLoading}
              aria-label={t("next")}
            >
              <span className="hidden leading-none sm:inline">{t("next")}</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {filterContent ? (
        <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
          <SheetContent side="right" className="flex flex-col">
            <SheetHeader>
              <SheetTitle>{filterTitle || t("filter")}</SheetTitle>
              {filterDescription ? (
                <SheetDescription>{filterDescription}</SheetDescription>
              ) : null}
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
              {filterContent}
            </div>

            <SheetFooter className="flex-row justify-end gap-2 border-t pt-4">
              {onResetFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onResetFilters()
                    setFilterOpen(false)
                  }}
                >
                  <RotateCcw data-icon="inline-start" />
                  {t("reset")}
                </Button>
              ) : null}
              <Button type="button" onClick={() => setFilterOpen(false)}>
                {t("apply")}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ) : null}
    </div>
  )
}
