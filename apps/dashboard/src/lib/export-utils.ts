import { APP_CONFIG } from "@/config/app.config"

export interface ExportColumn<T> {
  header: string
  accessor: (row: T, index: number) => string | number | null | undefined
}

const escapeCsvCell = (value: string | number | null | undefined): string => {
  const str = String(value ?? "")
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

const escapeHtml = (value: string | number | null | undefined): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

export function exportToCsv<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  filenamePrefix: string
): boolean {
  if (!rows.length) return false

  const headerLine = columns.map((col) => escapeCsvCell(col.header)).join(",")
  const dataLines = rows.map((row, index) =>
    columns.map((col) => escapeCsvCell(col.accessor(row, index))).join(",")
  )

  const csvContent = `\uFEFF${[headerLine, ...dataLines].join("\r\n")}`
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)

  const dateStamp = new Date().toISOString().slice(0, 10)
  const link = document.createElement("a")
  link.href = url
  link.download = `${filenamePrefix}-${dateStamp}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return true
}

export async function exportToPdf<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  title: string,
  filenamePrefix: string
): Promise<boolean> {
  if (!rows.length) return false

  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ])

  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" })
  const generatedAt = new Date().toLocaleString()

  doc.setFontSize(15)
  doc.text(title, 40, 42)
  doc.setFontSize(9)
  doc.setTextColor(107, 114, 128)
  doc.text(`${APP_CONFIG.appName}  •  ${generatedAt}`, 40, 58)
  doc.setTextColor(17, 24, 39)

  autoTable(doc, {
    startY: 72,
    head: [columns.map((col) => col.header)],
    body: rows.map((row, index) =>
      columns.map((col) => String(col.accessor(row, index) ?? ""))
    ),
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [24, 24, 27], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [249, 250, 251] },
  })

  const dateStamp = new Date().toISOString().slice(0, 10)
  doc.save(`${filenamePrefix}-${dateStamp}.pdf`)
  return true
}

export function printTable<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  title: string
): boolean {
  if (!rows.length) return false

  const printWindow = window.open("", "_blank", "width=960,height=720")
  if (!printWindow) return false

  const headerHtml = columns
    .map((col) => `<th>${escapeHtml(col.header)}</th>`)
    .join("")

  const bodyHtml = rows
    .map(
      (row, index) =>
        `<tr>${columns
          .map((col) => `<td>${escapeHtml(col.accessor(row, index))}</td>`)
          .join("")}</tr>`
    )
    .join("")

  const generatedAt = new Date().toLocaleString()

  printWindow.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)} - ${escapeHtml(APP_CONFIG.appName)}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 24px; color: #111827; }
      header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 16px; }
      h1 { font-size: 18px; margin: 0; }
      .meta { font-size: 12px; color: #6b7280; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; }
      th { background: #f3f4f6; font-weight: 600; }
      tr:nth-child(even) td { background: #fafafa; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>${escapeHtml(title)}</h1>
        <div class="meta">${escapeHtml(APP_CONFIG.appName)}</div>
      </div>
      <div class="meta">${escapeHtml(generatedAt)}</div>
    </header>
    <table>
      <thead><tr>${headerHtml}</tr></thead>
      <tbody>${bodyHtml}</tbody>
    </table>
    <script>
      window.onload = function () {
        window.print();
        window.onafterprint = function () { window.close(); };
      };
    </script>
  </body>
</html>`)
  printWindow.document.close()
  return true
}
