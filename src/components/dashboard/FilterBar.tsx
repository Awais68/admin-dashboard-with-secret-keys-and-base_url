// =============================================================
// src/components/dashboard/FilterBar.tsx
// Global filter bar — Date Range, Branch, Warehouse, Currency
// All widgets re-fetch when any filter changes
// =============================================================

import { FC, useState } from "react";
import {
  CalendarRange, Building2, Warehouse, RefreshCw,
  Save, ChevronDown, X, Filter,
} from "lucide-react";
import { useDashboard } from "../../store/AppContext";
import { FAKE_BRANCHES, FAKE_WAREHOUSES } from "../../lib/fakeData";

// ── Date presets ──────────────────────────────────────────────
interface DatePreset {
  label: string;
  getRange: () => { from: string; to: string };
}

const DATE_PRESETS: DatePreset[] = [
  {
    label: "Today",
    getRange: () => {
      const d = new Date().toISOString().split("T")[0];
      return { from: d, to: d };
    },
  },
  {
    label: "This Month",
    getRange: () => {
      const today = new Date();
      const from = new Date(today.getFullYear(), today.getMonth(), 1)
        .toISOString()
        .split("T")[0];
      return { from, to: today.toISOString().split("T")[0] };
    },
  },
  {
    label: "Last Month",
    getRange: () => {
      const today = new Date();
      const from = new Date(today.getFullYear(), today.getMonth() - 1, 1)
        .toISOString()
        .split("T")[0];
      const to = new Date(today.getFullYear(), today.getMonth(), 0)
        .toISOString()
        .split("T")[0];
      return { from, to };
    },
  },
  {
    label: "Q1 2024",
    getRange: () => ({ from: "2024-01-01", to: "2024-03-31" }),
  },
  {
    label: "YTD",
    getRange: () => {
      const today = new Date();
      return {
        from: `${today.getFullYear()}-01-01`,
        to: today.toISOString().split("T")[0],
      };
    },
  },
];

// ── Generic Select ─────────────────────────────────────────────
interface FilterSelectProps {
  icon: React.ElementType;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}

const FilterSelect: FC<FilterSelectProps> = ({
  icon: Icon, value, options, onChange,
}) => {
  const label = options.find((o) => o.value === value)?.label ?? value;

  return (
    <div className="relative">
      <div className="flex items-center gap-1.5 h-9 px-3 bg-slate-800/80 border border-slate-700/50 rounded-xl hover:border-slate-600 transition-colors cursor-pointer">
        <Icon size={13} className="text-slate-500 shrink-0" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent text-slate-200 text-xs font-medium focus:outline-none cursor-pointer appearance-none pr-5"
          style={{ WebkitAppearance: "none" }}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-800">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown size={11} className="text-slate-500 absolute right-2.5 pointer-events-none" />
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────
export const FilterBar: FC = () => {
  const {
    filters,
    setFilter,
    resetFilters,
    saveLayout,
    isSavingLayout,
    layout,
  } = useDashboard();

  const [presetOpen, setPresetOpen] = useState(false);
  const [activePreset, setActivePreset] = useState("This Month");

  const applyPreset = (preset: DatePreset) => {
    const { from, to } = preset.getRange();
    setFilter("dateFrom", from);
    setFilter("dateTo", to);
    setActivePreset(preset.label);
    setPresetOpen(false);
  };

  return (
    <div className="flex items-center gap-3 flex-wrap px-6 py-3 bg-slate-900/60 border-b border-slate-800/60 backdrop-blur-sm">
      {/* Filter Icon */}
      <div className="flex items-center gap-2 text-slate-500 shrink-0">
        <Filter size={13} />
        <span className="text-xs font-semibold uppercase tracking-widest">
          Filters
        </span>
      </div>

      <div className="w-px h-5 bg-slate-700/60 shrink-0" />

      {/* Date Preset Picker */}
      <div className="relative">
        <button
          onClick={() => setPresetOpen((o) => !o)}
          className="flex items-center gap-1.5 h-9 px-3 bg-slate-800/80 border border-slate-700/50 rounded-xl hover:border-slate-600 transition-colors text-xs font-medium text-slate-200"
        >
          <CalendarRange size={13} className="text-slate-500" />
          {activePreset}
          <ChevronDown size={11} className="text-slate-500" />
        </button>
        {presetOpen && (
          <div className="absolute top-11 left-0 z-30 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1.5 min-w-36">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p)}
                className={`w-full text-left px-4 py-2 text-xs transition-colors ${
                  activePreset === p.label
                    ? "text-blue-400 bg-blue-500/10"
                    : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Custom Date Range */}
      <div className="flex items-center gap-1.5 h-9 px-3 bg-slate-800/80 border border-slate-700/50 rounded-xl">
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => {
            setFilter("dateFrom", e.target.value);
            setActivePreset("Custom");
          }}
          className="bg-transparent text-slate-200 text-xs focus:outline-none"
        />
        <span className="text-slate-600 text-xs">→</span>
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => {
            setFilter("dateTo", e.target.value);
            setActivePreset("Custom");
          }}
          className="bg-transparent text-slate-200 text-xs focus:outline-none"
        />
      </div>

      {/* Branch */}
      <FilterSelect
        icon={Building2}
        value={filters.branch ?? "all"}
        options={FAKE_BRANCHES}
        onChange={(v) => setFilter("branch", v)}
      />

      {/* Warehouse */}
      <FilterSelect
        icon={Warehouse}
        value={filters.warehouse ?? "all"}
        options={FAKE_WAREHOUSES}
        onChange={(v) => setFilter("warehouse", v)}
      />

      {/* Spacer */}
      <div className="flex-1" />

      {/* Active filter count badge */}
      {(filters.branch !== "all" || filters.warehouse !== "all") && (
        <button
          onClick={resetFilters}
          className="flex items-center gap-1.5 h-9 px-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 text-xs font-medium hover:bg-blue-500/20 transition-colors"
        >
          <X size={11} />
          Clear filters
        </button>
      )}

      {/* Save Layout */}
      <button
        onClick={saveLayout}
        disabled={isSavingLayout}
        className="flex items-center gap-1.5 h-9 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white rounded-xl text-xs font-semibold transition-colors shadow-lg shadow-blue-600/20"
      >
        {isSavingLayout ? (
          <RefreshCw size={11} className="animate-spin" />
        ) : (
          <Save size={11} />
        )}
        Save Layout
      </button>

      {/* Last saved count */}
      <span className="text-slate-700 text-[10px] font-mono hidden md:block">
        {layout.length} widgets
      </span>
    </div>
  );
};
