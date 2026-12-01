import { type ReactNode, useMemo, useState } from "react"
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
import {
  type DataTableColumn,
  type DataTableSortDirection,
  type DataTableSortState,
} from "./types"

type ClientDataTableProps<TData> = {
  data: TData[]
  columns: DataTableColumn<TData>[]
  getRowId: (row: TData, index: number) => string
  emptyMessage?: string
  className?: string
  title?: ReactNode
  description?: ReactNode
  pageSizeOptions?: number[]
  initialPageSize?: number
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchKeys?: Array<(row: TData) => string | number | null | undefined>
  defaultSort?: DataTableSortState
  isLoading?: boolean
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

const normalizeText = (value: string | number | null | undefined): string =>
  String(value ?? "")
    .trim()
    .toLowerCase()

const comparePrimitive = (
  left: string | number | boolean | Date | null | undefined,
  right: string | number | boolean | Date | null | undefined,
  direction: DataTableSortDirection
): number => {
  const leftComparable =
    left instanceof Date
      ? left.getTime()
      : typeof left === "boolean"
        ? Number(left)
        : (left ?? "")
  const rightComparable =
    right instanceof Date
      ? right.getTime()
      : typeof right === "boolean"
        ? Number(right)
        : (right ?? "")

  const result =
    typeof leftComparable === "number" && typeof rightComparable === "number"
      ? leftComparable - rightComparable
      : String(leftComparable).localeCompare(
          String(rightComparable),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          }
        )

  return direction === "asc" ? result : result * -1
}

export function ClientDataTable<TData>({
  data,
  columns,
  getRowId,
  emptyMessage = "No data found.",
  className,
  title,
  description,
  pageSizeOptions = [5, 10, 20],
  initialPageSize = 10,
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  searchKeys = [],
  defaultSort,
  isLoading = false,
  onAdd,
  addLabel,
  actions,
  filterContent,
  filterTitle,
  filterDescription,
  activeFilterCount = 0,
  onResetFilters,
  renderMobileCard,
}: ClientDataTableProps<TData>) {
  const { t } = useTranslation()
  const [internalSearch, setInternalSearch] = useState("")
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [sortState, setSortState] = useState<DataTableSortState | null>(
    defaultSort ?? null
  )

  const query = searchValue ?? internalSearch

  const filteredRows = useMemo(() => {
    if (!query.trim()) {
      return data
    }

    const normalizedQuery = normalizeText(query)

    return data.filter((row) =>
      searchKeys.some((keyGetter) =>
        normalizeText(keyGetter(row)).includes(normalizedQuery)
      )
    )
  }, [data, query, searchKeys])

  const sortedRows = useMemo(() => {
    if (!sortState) {
      return filteredRows
    }

    const activeColumn = columns.find(
      (column) => column.id === sortState.columnId
    )
    if (!activeColumn?.sortable) {
      return filteredRows
    }

    const getSortValue =
      activeColumn.sortValue ??
      ((row: TData) => {
        const value = activeColumn.cell(row)
        if (
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean"
        ) {
          return value
        }
        return ""
      })

    return [...filteredRows].sort((left, right) =>
      comparePrimitive(
        getSortValue(left),
        getSortValue(right),
        sortState.direction
      )
    )
  }, [columns, filteredRows, sortState])

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const pagedRows = sortedRows.slice(start, start + pageSize)
  const from = sortedRows.length ? start + 1 : 0
  const to = Math.min(start + pageSize, sortedRows.length)

  const onQueryChange = (value: string) => {
    setPage(1)
    if (onSearchChange) {
      onSearchChange(value)
      return
    }
    setInternalSearch(value)
  }

  const onSortToggle = (column: DataTableColumn<TData>) => {
    if (!column.sortable) {
      return
    }

    setPage(1)
    setSortState((previous) => {
      if (!previous || previous.columnId !== column.id) {
        return { columnId: column.id, direction: "asc" }
      }

      if (previous.direction === "asc") {
        return { columnId: column.id, direction: "desc" }
      }

      return null
    })
  }

  const onPageSizeChange = (value: string) => {
    const nextSize = Number(value)
    if (!Number.isFinite(nextSize) || nextSize <= 0) {
      return
    }
    setPageSize(nextSize)
    setPage(1)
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
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={searchPlaceholder}
              className="pl-8"
            />
          </div>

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
                  {column.sortable ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="-ml-2 h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                      onClick={() => onSortToggle(column)}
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
            ) : pagedRows.length ? (
              pagedRows.map((row, index) => (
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
        ) : pagedRows.length ? (
          pagedRows.map((row, index) => {
            const rowNumber = start + index + 1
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
            {t("showing range of total", {
              from,
              to,
              total: sortedRows.length,
            })}
          </span>
          <span className="sm:hidden">
            {from}-{to} / {sortedRows.length}
          </span>
        </p>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="hidden sm:inline">{t("rows per page")}</span>
            <Select
              value={String(pageSize)}
              onValueChange={(val) => onPageSizeChange(String(val))}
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

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="default"
              className="h-7 w-7 px-0 sm:h-8 sm:w-auto sm:px-2.5"
              onClick={() => setPage((previous) => Math.max(previous - 1, 1))}
              disabled={safePage <= 1}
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
              onClick={() =>
                setPage((previous) => Math.min(previous + 1, totalPages))
              }
              disabled={safePage >= totalPages}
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
