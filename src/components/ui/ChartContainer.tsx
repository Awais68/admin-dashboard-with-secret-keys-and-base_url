// =============================================================
// src/components/ui/ChartContainer.tsx
// Recharts wrapper — Bar, Line, Area, Pie, Donut — with drill-down
// =============================================================

import { FC, useMemo } from "react";
import {
  BarChart, Bar,
  LineChart, Line,
  AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { AlertTriangle } from "lucide-react";
import type { WidgetConfig, WidgetDataRow } from "../../types";

// ── Palette ───────────────────────────────────────────────────
const CHART_COLORS = [
  "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6",
  "#f43f5e", "#06b6d4", "#84cc16", "#fb923c",
];

// ── Custom Tooltip ────────────────────────────────────────────
const CustomTooltip: FC<{
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 shadow-2xl min-w-32">
      {label && <p className="text-slate-400 text-xs mb-2 font-medium">{label}</p>}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-sm">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: p.color }}
          />
          <span className="text-slate-300 font-medium">
            {typeof p.value === "number"
              ? p.value >= 1000
                ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(p.value)
                : p.value.toLocaleString()
              : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// ── Props ─────────────────────────────────────────────────────
interface ChartContainerProps {
  config: WidgetConfig;
  rows: WidgetDataRow[];
  isLoading?: boolean;
  isError?: boolean;
  height?: number;
  onSegmentClick?: (value: string | number, label: string) => void;
}

// ── Component ─────────────────────────────────────────────────
export const ChartContainer: FC<ChartContainerProps> = ({
  config,
  rows,
  isLoading,
  isError,
  height = 220,
  onSegmentClick,
}) => {
  const xMapping = config.columnMappings.find((m) => m.axis === "x");
  const yMappings = config.columnMappings.filter((m) => m.axis === "y");
  const labelMapping = config.columnMappings.find((m) => m.axis === "label");
  const valueMapping = config.columnMappings.find((m) => m.axis === "value");

  // Transform rows for recharts
  const chartData = useMemo(() => {
    return rows.map((row) => {
      const entry: Record<string, string | number | null> = {};
      config.columnMappings.forEach((m) => {
        entry[m.sqlColumn] = row[m.sqlColumn] ?? 0;
      });
      return entry;
    });
  }, [rows, config.columnMappings]);

  // Shared skeleton
  if (isLoading) {
    return (
      <div className="h-full flex flex-col gap-3 animate-pulse p-2">
        <div className="w-full flex-1 rounded-lg bg-slate-700/40" />
        <div className="flex justify-center gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-16 h-2 bg-slate-700/40 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !rows.length) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-600">
        {isError ? (
          <>
            <AlertTriangle size={20} className="text-red-400/60" />
            <p className="text-xs text-red-400/60">Failed to load chart</p>
          </>
        ) : (
          <p className="text-xs">No data available</p>
        )}
      </div>
    );
  }

  // ── Axis config ───────────────────────────────────────────
  const sharedAxisProps = {
    tick: { fill: "#64748b", fontSize: 11, fontFamily: "monospace" },
    axisLine: { stroke: "#1e293b" },
    tickLine: false,
  } as const;

  const sharedGridProps = {
    strokeDasharray: "3 3",
    stroke: "#1e293b",
    vertical: false,
  };

  // ── Bar Chart ─────────────────────────────────────────────
  if (config.type === "bar") {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} barCategoryGap="30%">
          <CartesianGrid {...sharedGridProps} />
          <XAxis dataKey={xMapping?.sqlColumn} {...sharedAxisProps} />
          <YAxis
            {...sharedAxisProps}
            tickFormatter={(v: number) =>
              v >= 1000000
                ? `$${(v / 1000000).toFixed(1)}M`
                : v >= 1000
                ? `$${(v / 1000).toFixed(0)}K`
                : String(v)
            }
          />
          <Tooltip content={<CustomTooltip />} />
          {yMappings.map((m, i) => (
            <Bar
              key={m.sqlColumn}
              dataKey={m.sqlColumn}
              name={m.label}
              fill={m.color ?? CHART_COLORS[i % CHART_COLORS.length]}
              radius={[4, 4, 0, 0]}
              opacity={0.9}
              onClick={(data) => {
                if (onSegmentClick && xMapping) {
                  onSegmentClick(
                    data[m.sqlColumn] as number,
                    String(data[xMapping.sqlColumn])
                  );
                }
              }}
              className="cursor-pointer"
            />
          ))}
          {yMappings.length > 1 && (
            <Legend
              wrapperStyle={{ fontSize: 11, color: "#64748b", paddingTop: 8 }}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // ── Line Chart ────────────────────────────────────────────
  if (config.type === "line") {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData}>
          <CartesianGrid {...sharedGridProps} />
          <XAxis dataKey={xMapping?.sqlColumn} {...sharedAxisProps} />
          <YAxis
            {...sharedAxisProps}
            tickFormatter={(v: number) =>
              v >= 1000000 ? `$${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `$${(v / 1000).toFixed(0)}K` : String(v)
            }
          />
          <Tooltip content={<CustomTooltip />} />
          {yMappings.map((m, i) => (
            <Line
              key={m.sqlColumn}
              dataKey={m.sqlColumn}
              name={m.label}
              stroke={m.color ?? CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2.5}
              dot={{ r: 4, fill: m.color ?? CHART_COLORS[i], strokeWidth: 0 }}
              activeDot={{ r: 6 }}
              type="monotone"
            />
          ))}
          {yMappings.length > 1 && (
            <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // ── Area Chart ────────────────────────────────────────────
  if (config.type === "area") {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
          <defs>
            {yMappings.map((m, i) => (
              <linearGradient key={m.sqlColumn} id={`grad_${m.sqlColumn}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="10%" stopColor={m.color ?? CHART_COLORS[i]} stopOpacity={0.25} />
                <stop offset="95%" stopColor={m.color ?? CHART_COLORS[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...sharedGridProps} />
          <XAxis dataKey={xMapping?.sqlColumn} {...sharedAxisProps} />
          <YAxis {...sharedAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          {yMappings.map((m, i) => (
            <Area
              key={m.sqlColumn}
              dataKey={m.sqlColumn}
              name={m.label}
              stroke={m.color ?? CHART_COLORS[i]}
              strokeWidth={2}
              fill={`url(#grad_${m.sqlColumn})`}
              type="monotone"
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  // ── Pie / Donut ───────────────────────────────────────────
  if (config.type === "pie" || config.type === "donut") {
    const isDonut = config.type === "donut";
    const pieData = chartData.map((row, i) => ({
      name: String(row[labelMapping?.sqlColumn ?? ""] ?? `Item ${i + 1}`),
      value: Number(row[valueMapping?.sqlColumn ?? 0] ?? 0),
      fill: CHART_COLORS[i % CHART_COLORS.length],
    }));

    const total = pieData.reduce((s, d) => s + d.value, 0);

    return (
      <div className="relative h-full flex items-center">
        <ResponsiveContainer width="60%" height={height}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={isDonut ? "55%" : "0%"}
              outerRadius="85%"
              dataKey="value"
              paddingAngle={isDonut ? 3 : 0}
              onClick={(data) => {
                if (onSegmentClick) onSegmentClick(data.value, data.name);
              }}
              className="cursor-pointer"
            >
              {pieData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} opacity={0.9} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            {isDonut && (
              <text x="50%" y="48%" textAnchor="middle" fill="#fff" fontSize={13} fontWeight={700} fontFamily="monospace">
                {total >= 1000000 ? `$${(total / 1000000).toFixed(1)}M` : `$${(total / 1000).toFixed(0)}K`}
              </text>
            )}
          </PieChart>
        </ResponsiveContainer>
        {/* Custom Legend */}
        <div className="flex flex-col gap-2 w-40% pl-2 overflow-y-auto max-h-48">
          {pieData.map((d, i) => {
            const pct = total > 0 ? ((d.value / total) * 100).toFixed(1) : "0";
            return (
              <div key={i} className="flex items-center gap-2 group cursor-pointer" onClick={() => onSegmentClick?.(d.value, d.name)}>
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: d.fill }} />
                <span className="text-slate-400 text-xs truncate flex-1">{d.name}</span>
                <span className="text-slate-500 text-xs font-mono">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return <div className="text-slate-500 text-xs p-4">Unsupported chart type: {config.type}</div>;
};
