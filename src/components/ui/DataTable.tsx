// =============================================================
// src/components/ui/DataTable.tsx
// TanStack Table (v8) — sortable, paginated, Excel export
// =============================================================

import { FC, useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table";
import {
  ChevronUp, ChevronDown, ChevronsUpDown,
  ChevronLeft, ChevronRight, Download, Search,
} from "lucide-react";
import type { WidgetConfig, WidgetDataRow } from "../../types";

// ── Currency / Number formatter ────────────────────────────────
function formatCell(value: unknown, format?: string): string {
  if (value === null || value === undefined) return "—";
  const num = typeof value === "number" ? value : parseFloat(String(value));
  if (isNaN(num)) return String(value);

  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(num);
    case "percent":
      return `${num.toFixed(1)}%`;
    case "number":
      return new Intl.NumberFormat("en-US").format(num);
    default:
      return String(value);
  }
}

// ── Excel Export (CSV fallback) ────────────────────────────────
function exportToCSV(rows: WidgetDataRow[], columns: string[], name: string): void {
  const header = columns.join(",");
  const body = rows
    .map((row) =>
      columns
        .map((col) => {
          const val = row[col];
          return typeof val === "string" && val.includes(",")
            ? `"${val}"`
            : String(val ?? "");
        })
        .join(",")
    )
    .join("\n");
  const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Props ──────────────────────────────────────────────────────
interface DataTableProps {
  config: WidgetConfig;
  rows: WidgetDataRow[];
  isLoading?: boolean;
  isError?: boolean;
  onRowClick?: (row: WidgetDataRow) => void;
  pageSize?: number;
}

// ── Skeleton ──────────────────────────────────────────────────
const TableSkeleton: FC<{ cols: number; rows: number }> = ({ cols, rows: rowCount }) => (
  <div className="animate-pulse">
    <div className="grid gap-2">
      {Array.from({ length: rowCount }).map((_, ri) => (
        <div key={ri} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, ci) => (
            <div key={ci} className="h-4 bg-slate-700/40 rounded" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

// ── Component ─────────────────────────────────────────────────
export const DataTable: FC<DataTableProps> = ({
  config,
  rows,
  isLoading,
  isError,
  onRowClick,
  pageSize = 8,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  // Build TanStack column defs from widget config
  const columns = useMemo<ColumnDef<WidgetDataRow>[]>(() => {
    return config.columnMappings.map((m) => ({
      id: m.sqlColumn,
      accessorKey: m.sqlColumn,
      header: m.label,
      cell: ({ getValue }) => {
        const val = getValue();
        const formatted = formatCell(val, m.format);
        const isCurrency = m.format === "currency";
        const isNeg =
          isCurrency && typeof val === "number" && val < 0;

        return (
          <span
            className={`font-mono text-xs ${
              isCurrency
                ? isNeg
                  ? "text-red-400"
                  : "text-emerald-300"
                : "text-slate-200"
            }`}
          >
            {formatted}
          </span>
        );
      },
      enableSorting: true,
    }));
  }, [config.columnMappings]);

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const colKeys = config.columnMappings.map((m) => m.sqlColumn);

  if (isError) {
    return (
      <div className="flex items-center justify-center h-32 text-red-400 text-xs">
        Failed to load table data
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div className="relative flex-1 max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search table..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          />
        </div>
        <button
          onClick={() => exportToCSV(rows, colKeys, config.name)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors border border-slate-600"
        >
          <Download size={11} />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto rounded-lg border border-slate-700/40">
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton cols={colKeys.length} rows={5} />
          </div>
        ) : (
          <table className="w-full text-sm border-collapse">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-slate-700/60 bg-slate-900/80 sticky top-0">
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-3 py-2.5 text-left text-slate-500 text-xs font-semibold uppercase tracking-wider whitespace-nowrap select-none cursor-pointer hover:text-slate-300 transition-colors"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() &&
                          (header.column.getIsSorted() === "asc" ? (
                            <ChevronUp size={11} className="text-blue-400" />
                          ) : header.column.getIsSorted() === "desc" ? (
                            <ChevronDown size={11} className="text-blue-400" />
                          ) : (
                            <ChevronsUpDown size={11} className="text-slate-700" />
                          ))}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-700/20 transition-colors cursor-pointer group"
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-3 py-2.5 text-slate-300 text-xs whitespace-nowrap"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="py-8 text-center text-slate-600 text-xs">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && rows.length > pageSize && (
        <div className="flex items-center justify-between shrink-0 pt-1">
          <span className="text-slate-600 text-xs">
            {table.getFilteredRowModel().rows.length} records •{" "}
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 disabled:opacity-30 hover:text-white hover:border-blue-500/50 transition-all"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 disabled:opacity-30 hover:text-white hover:border-blue-500/50 transition-all"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
