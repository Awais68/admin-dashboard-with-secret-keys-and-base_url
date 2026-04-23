// =============================================================
// src/components/dashboard/WidgetLoader.tsx
// Component Factory — receives JSON config → renders correct widget
// New widget types appear automatically, no code changes needed
// =============================================================

import { FC, useState } from "react";
import {
  BarChart2, LineChart, PieChart, Table2,
  TrendingUp, RefreshCw, MoreVertical, X, Maximize2,
  ChevronRight,
} from "lucide-react";
import type { WidgetConfig, WidgetDataRow, DrillDownContext } from "../../types";
import { useWidgetData } from "../../hooks/useWidgetData";
import { useDashboard } from "../../store/AppContext";
import { KpiCard } from "../ui/KpiCard";
import { ChartContainer } from "../ui/ChartContainer";
import { DataTable } from "../ui/DataTable";

// ── Widget type → icon map ────────────────────────────────────
const WIDGET_ICONS: Record<string, React.ElementType> = {
  kpi: TrendingUp,
  bar: BarChart2,
  line: LineChart,
  area: LineChart,
  pie: PieChart,
  donut: PieChart,
  table: Table2,
};

// ── Widget type → chart height ────────────────────────────────
const CHART_HEIGHT: Record<string, number> = {
  bar: 210, line: 210, area: 210, pie: 190, donut: 190,
};

// ── Widget Header ─────────────────────────────────────────────
interface WidgetHeaderProps {
  config: WidgetConfig;
  executionMs?: number;
  isFetching?: boolean;
  onRefresh: () => void;
  onClose?: () => void;
}

const WidgetHeader: FC<WidgetHeaderProps> = ({
  config, executionMs, isFetching, onRefresh, onClose,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const Icon = WIDGET_ICONS[config.type] ?? TrendingUp;

  return (
    <div className="flex items-center gap-2 px-4 pt-3 pb-2 border-b border-slate-700/30 shrink-0">
      <div className="w-6 h-6 rounded-md bg-slate-700/60 flex items-center justify-center shrink-0">
        <Icon size={12} className="text-blue-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-200 text-xs font-semibold truncate">{config.name}</p>
        <p className="text-slate-600 text-[10px] truncate">{config.module}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {executionMs !== undefined && !isFetching && (
          <span className="text-slate-700 text-[10px] font-mono hidden sm:block">
            {executionMs}ms
          </span>
        )}
        <button
          onClick={onRefresh}
          className="w-6 h-6 rounded-md flex items-center justify-center text-slate-600 hover:text-slate-300 hover:bg-slate-700/50 transition-all"
        >
          <RefreshCw size={11} className={isFetching ? "animate-spin text-blue-400" : ""} />
        </button>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-600 hover:text-slate-300 hover:bg-slate-700/50 transition-all"
          >
            <MoreVertical size={11} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-7 z-20 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 min-w-32">
              {[
                { label: "Refresh", icon: RefreshCw, action: () => { onRefresh(); setMenuOpen(false); } },
                { label: "Full Screen", icon: Maximize2, action: () => setMenuOpen(false) },
              ].map(({ label, icon: I, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors"
                >
                  <I size={11} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <X size={11} />
          </button>
        )}
      </div>
    </div>
  );
};

// ── Drill-Down Modal ──────────────────────────────────────────
interface DrillDownModalProps {
  ctx: DrillDownContext;
  onClose: () => void;
}

const DrillDownModal: FC<DrillDownModalProps> = ({ ctx, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6">
    <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl">
      <div className="flex items-center gap-3 p-5 border-b border-slate-800">
        <ChevronRight size={14} className="text-blue-400" />
        <div>
          <p className="text-white font-semibold text-sm">{ctx.widgetName}</p>
          <p className="text-slate-500 text-xs">
            Drill-down: <strong className="text-blue-400">{ctx.clickedLabel}</strong>
          </p>
        </div>
        <button
          onClick={onClose}
          className="ml-auto w-8 h-8 flex items-center justify-center rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
        >
          <X size={14} />
        </button>
      </div>
      <div className="flex-1 overflow-auto p-5">
        {ctx.rows.length > 0 ? (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-800">
                {Object.keys(ctx.rows[0]).map((k) => (
                  <th key={k} className="text-left py-2 px-3 text-slate-500 uppercase tracking-wider font-medium">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {ctx.rows.map((row, i) => (
                <tr key={i} className="hover:bg-slate-800/40">
                  {Object.values(row).map((v, j) => (
                    <td key={j} className="py-2 px-3 text-slate-300 font-mono">
                      {String(v ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-slate-600 text-center py-8">No detail records found</p>
        )}
      </div>
    </div>
  </div>
);

// ── Main WidgetLoader ─────────────────────────────────────────
interface WidgetLoaderProps {
  config: WidgetConfig;
  onClose?: () => void;
}

export const WidgetLoader: FC<WidgetLoaderProps> = ({ config, onClose }) => {
  const { filters, openDrillDown, drillDown, closeDrillDown } = useDashboard();

  const {
    data: widgetData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useWidgetData(config.id, filters, config.refreshIntervalSec);

  const rows: WidgetDataRow[] = widgetData?.rows ?? [];

  // Drill-down handler
  const handleSegmentClick = (value: string | number, label: string) => {
    openDrillDown({
      widgetId: config.id,
      widgetName: config.name,
      clickedValue: value,
      clickedLabel: label,
      filterKey: config.columnMappings.find((m) => m.axis === "x")?.sqlColumn ?? "",
      rows: rows.slice(0, 10), // pass detailed rows for modal
    });
  };

  // ── Render content based on widget type ───────────────────
  const renderContent = () => {
    if (config.type === "kpi" || config.type === "card") {
      return (
        <KpiCard
          config={config}
          rows={rows}
          isLoading={isLoading}
          isError={isError}
          executionMs={widgetData?.executionMs}
          onClick={() => handleSegmentClick(rows[0] ? Object.values(rows[0])[0] as number : 0, config.name)}
        />
      );
    }

    if (config.type === "table") {
      return (
        <DataTable
          config={config}
          rows={rows}
          isLoading={isLoading}
          isError={isError}
          onRowClick={(row) => handleSegmentClick(Object.values(row)[0] as number, String(Object.values(row)[1] ?? ""))}
        />
      );
    }

    // chart types: bar | line | area | pie | donut
    return (
      <ChartContainer
        config={config}
        rows={rows}
        isLoading={isLoading}
        isError={isError}
        height={CHART_HEIGHT[config.type] ?? 210}
        onSegmentClick={handleSegmentClick}
      />
    );
  };

  return (
    <>
      <div className="h-full flex flex-col bg-slate-800/50 border border-slate-700/40 rounded-xl overflow-hidden hover:border-slate-600/60 transition-colors">
        {config.type !== "kpi" && config.type !== "card" && (
          <WidgetHeader
            config={config}
            executionMs={widgetData?.executionMs}
            isFetching={isFetching}
            onRefresh={() => refetch()}
            onClose={onClose}
          />
        )}
        <div className="flex-1 p-4 min-h-0 overflow-hidden">
          {renderContent()}
        </div>
      </div>

      {/* Drill-Down Modal */}
      {drillDown?.widgetId === config.id && (
        <DrillDownModal ctx={drillDown} onClose={closeDrillDown} />
      )}
    </>
  );
};
