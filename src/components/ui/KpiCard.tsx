// =============================================================
// src/components/ui/KpiCard.tsx
// Executive KPI card — value + trend arrow + sparkline optional
// =============================================================

import { FC, useMemo } from "react";
import {
  TrendingUp, TrendingDown, Minus, RefreshCw, AlertTriangle,
} from "lucide-react";
import type { WidgetConfig, WidgetDataRow } from "../../types";

// ── Helpers ───────────────────────────────────────────────────
function formatValue(
  raw: number | string | null,
  format: string,
  prefix?: string,
  suffix?: string
): string {
  if (raw === null || raw === undefined) return "—";
  const num = typeof raw === "string" ? parseFloat(raw) : raw;
  if (isNaN(num)) return String(raw);

  let formatted: string;
  switch (format) {
    case "currency":
      formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(num);
      break;
    case "percent":
      formatted = `${num.toFixed(1)}%`;
      break;
    case "number":
      formatted = new Intl.NumberFormat("en-US").format(num);
      break;
    default:
      formatted = String(raw);
  }

  return `${prefix ?? ""}${formatted}${suffix ?? ""}`;
}

// ── Props ─────────────────────────────────────────────────────
interface KpiCardProps {
  config: WidgetConfig;
  rows: WidgetDataRow[];
  isLoading?: boolean;
  isError?: boolean;
  executionMs?: number;
  onClick?: () => void;
}

// Trend data — compare to previous value stored in config / prior period
const MOCK_CHANGE: Record<string, { percent: number; prev: number }> = {
  w1: { percent: 12.4, prev: 2534000 },
  w2: { percent: -3.1, prev: 1160000 },
  w8: { percent: 2.1, prev: 34.0 },
};

// ── Component ─────────────────────────────────────────────────
export const KpiCard: FC<KpiCardProps> = ({
  config,
  rows,
  isLoading,
  isError,
  executionMs,
  onClick,
}) => {
  const mapping = config.columnMappings.find((m) => m.axis === "value");

  const rawValue = useMemo(() => {
    if (!mapping || !rows[0]) return null;
    return rows[0][mapping.sqlColumn] ?? null;
  }, [rows, mapping]);

  const trendData = MOCK_CHANGE[config.id];
  const changePercent = trendData?.percent ?? 0;
  const isPositive = changePercent > 0;
  const isNeutral = changePercent === 0;

  // Skeleton / Loading State
  if (isLoading) {
    return (
      <div className="h-full rounded-xl bg-slate-800/60 border border-slate-700/40 p-5 flex flex-col justify-between animate-pulse">
        <div className="w-32 h-3 bg-slate-700 rounded mb-4" />
        <div className="w-40 h-8 bg-slate-700 rounded" />
        <div className="w-20 h-3 bg-slate-700/60 rounded mt-3" />
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="h-full rounded-xl bg-slate-800/60 border border-red-500/20 p-5 flex flex-col items-center justify-center gap-2">
        <AlertTriangle size={20} className="text-red-400" />
        <p className="text-red-400 text-xs font-medium">Failed to load data</p>
      </div>
    );
  }

  const formattedValue = mapping
    ? formatValue(rawValue, mapping.format ?? "number")
    : "—";

  const TrendIcon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown;
  const trendColor = isNeutral
    ? "text-slate-400"
    : isPositive
    ? "text-emerald-400"
    : "text-red-400";
  const trendBg = isNeutral
    ? "bg-slate-700/40"
    : isPositive
    ? "bg-emerald-500/10 border border-emerald-500/20"
    : "bg-red-500/10 border border-red-500/20";

  const moduleColors: Record<string, string> = {
    Sales: "from-blue-500/10 to-blue-500/5 border-blue-500/20",
    Finance: "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20",
    Inventory: "from-amber-500/10 to-amber-500/5 border-amber-500/20",
    Purchasing: "from-purple-500/10 to-purple-500/5 border-purple-500/20",
  };

  const cardStyle =
    moduleColors[config.module] ??
    "from-slate-800/80 to-slate-800/40 border-slate-700/40";

  return (
    <div
      className={`h-full rounded-xl bg-gradient-to-br ${cardStyle} border p-5 flex flex-col justify-between cursor-pointer hover:border-opacity-80 transition-all duration-200 group`}
      onClick={onClick}
      role="button"
      tabIndex={0}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest leading-tight">
          {mapping?.label ?? config.name}
        </p>
        <span
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${trendBg} ${trendColor} shrink-0`}
        >
          <TrendIcon size={10} />
          {Math.abs(changePercent).toFixed(1)}%
        </span>
      </div>

      {/* Main Value */}
      <div>
        <p className="text-3xl font-bold text-white tracking-tight leading-none mt-3 font-mono">
          {formattedValue}
        </p>
        {trendData && (
          <p className="text-slate-500 text-xs mt-2">
            vs{" "}
            {formatValue(trendData.prev, mapping?.format ?? "number")}{" "}
            last period
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/40">
        <span className="text-slate-600 text-xs uppercase tracking-wider font-medium">
          {config.module}
        </span>
        {executionMs !== undefined && (
          <span className="text-slate-700 text-xs flex items-center gap-1">
            <RefreshCw size={9} />
            {executionMs}ms
          </span>
        )}
      </div>
    </div>
  );
};
