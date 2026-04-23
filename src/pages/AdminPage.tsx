// =============================================================
// src/pages/AdminPage.tsx
// Admin portal — Widget CRUD, Access matrix
// =============================================================

import { FC, useState } from "react";
import {
  Plus, Pencil, Trash2, Search, BarChart2, Table2,
  TrendingUp, PieChart, LineChart, Layers, RefreshCw,
  Shield, Settings,
} from "lucide-react";
import type { WidgetConfig, WidgetType, SAPModule } from "../types";
import { useWidgets, useDeleteWidget } from "../hooks/useWidgetData";
import { useDashboard } from "../store/AppContext";
import { WidgetDesigner } from "../components/admin/WidgetDesigner";

const TYPE_ICONS: Record<WidgetType, React.ElementType> = {
  kpi: TrendingUp, bar: BarChart2, line: LineChart,
  area: LineChart, pie: PieChart, donut: PieChart, table: Table2,
};

const TYPE_COLORS: Record<WidgetType, string> = {
  kpi:   "text-amber-400 bg-amber-500/10 border-amber-500/20",
  bar:   "text-blue-400 bg-blue-500/10 border-blue-500/20",
  line:  "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  area:  "text-teal-400 bg-teal-500/10 border-teal-500/20",
  pie:   "text-purple-400 bg-purple-500/10 border-purple-500/20",
  donut: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  table: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

const MODULE_TEXT: Record<SAPModule, string> = {
  Sales: "text-blue-400", Finance: "text-emerald-400",
  Inventory: "text-amber-400", Purchasing: "text-purple-400",
  Production: "text-rose-400",
};

// ── Widget List ────────────────────────────────────────────────
const WidgetList: FC<{ onEdit: (w: WidgetConfig) => void; onCreate: () => void }> = ({ onEdit, onCreate }) => {
  const { data: widgets = [], isLoading, refetch } = useWidgets();
  const { mutate: deleteWidget } = useDeleteWidget();
  const { addToast } = useDashboard();
  const [search, setSearch] = useState("");
  const [filterModule, setFilterModule] = useState<SAPModule | "all">("all");

  const filtered = widgets.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase()) &&
    (filterModule === "all" || w.module === filterModule)
  );

  const allModules: (SAPModule | "all")[] = ["all", "Sales", "Finance", "Inventory", "Purchasing"];

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-800 shrink-0 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search widgets…"
            className="w-full pl-8 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/40" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {allModules.map((m) => (
            <button key={m} onClick={() => setFilterModule(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border capitalize transition-all ${filterModule === m ? "bg-blue-500 border-blue-500 text-white" : "bg-slate-800 border-slate-700 text-slate-400 hover:border-blue-500/40 hover:text-slate-200"}`}>
              {m}
            </button>
          ))}
        </div>
        <button onClick={() => refetch()} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition-colors">
          <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
        </button>
        <button onClick={onCreate} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-blue-600/20">
          <Plus size={13} /> New Widget
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 px-5 py-3 border-b border-slate-800 shrink-0">
        {(["kpi", "bar", "table", "pie"] as WidgetType[]).map((type) => {
          const count = widgets.filter((w) => w.type === type).length;
          const Icon = TYPE_ICONS[type];
          return (
            <div key={type} className="bg-slate-800/40 border border-slate-700/40 rounded-xl p-3 flex items-center gap-3">
              <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${TYPE_COLORS[type]}`}><Icon size={12} /></div>
              <div><p className="text-white text-sm font-bold leading-none">{count}</p><p className="text-slate-500 text-[10px] capitalize mt-0.5">{type}</p></div>
            </div>
          );
        })}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
        {isLoading ? (
          <div className="p-5 space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 bg-slate-800/40 rounded-xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-600"><Layers size={24} className="mx-auto mb-3 opacity-40" /><p className="text-sm">No widgets found</p></div>
        ) : filtered.map((widget) => {
          const Icon = TYPE_ICONS[widget.type];
          return (
            <div key={widget.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-800/30 transition-colors group">
              <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${TYPE_COLORS[widget.type]}`}><Icon size={14} /></div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{widget.name}</p>
                <p className="text-slate-600 text-[11px] font-mono truncate mt-0.5">{widget.description || widget.sqlQuery.slice(0, 55) + "…"}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs font-semibold ${MODULE_TEXT[widget.module]}`}>{widget.module}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/80 text-slate-400 font-mono">{widget.commandType}</span>
              </div>
              <div className="flex gap-1 shrink-0">
                {widget.allowedRoles.map((r) => (
                  <span key={r} className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">{r}</span>
                ))}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button onClick={() => onEdit(widget)} className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-blue-500/20 hover:text-blue-400 text-slate-400 flex items-center justify-center transition-all"><Pencil size={12} /></button>
                <button onClick={() => { if (confirm(`Delete "${widget.name}"?`)) deleteWidget(widget.id, { onSuccess: () => addToast(`"${widget.name}" deleted`, "error") }); }}
                  className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-red-500/20 hover:text-red-400 text-slate-400 flex items-center justify-center transition-all"><Trash2 size={12} /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Access Control ─────────────────────────────────────────────
const AccessControlTab: FC = () => {
  const { data: widgets = [], isLoading } = useWidgets();
  const roles = ["CFO", "Admin", "Manager", "Viewer"] as const;
  const [activeModule, setActiveModule] = useState<SAPModule | "all">("all");
  const modules: SAPModule[] = ["Sales", "Finance", "Inventory", "Purchasing"];
  const filtered = activeModule === "all" ? widgets : widgets.filter((w) => w.module === activeModule);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-800 shrink-0 flex-wrap">
        <Shield size={13} className="text-blue-400" />
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Access Matrix</span>
        <div className="flex gap-1.5">
          {(["all", ...modules] as const).map((m) => (
            <button key={m} onClick={() => setActiveModule(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border capitalize transition-all ${activeModule === m ? "bg-blue-500 border-blue-500 text-white" : "bg-slate-800 border-slate-700 text-slate-400 hover:border-blue-500/40"}`}>
              {m}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-auto p-5">
        <p className="text-slate-600 text-xs mb-4">Edit individual widgets in Widget Designer to change role assignments.</p>
        {isLoading ? <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 bg-slate-800/40 rounded-xl animate-pulse" />)}</div>
          : (
          <div className="rounded-xl border border-slate-700/40 overflow-hidden">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/60">
                  <th className="text-left py-3 px-4 text-slate-500 font-semibold uppercase tracking-wider">Widget</th>
                  <th className="text-left py-3 px-4 text-slate-500 font-semibold uppercase tracking-wider">Module</th>
                  {roles.map((r) => <th key={r} className="py-3 px-4 text-center text-slate-500 font-semibold uppercase tracking-wider">{r}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filtered.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 text-slate-200 font-medium">{w.name}</td>
                    <td className="py-3 px-4"><span className={`text-xs font-semibold ${MODULE_TEXT[w.module]}`}>{w.module}</span></td>
                    {roles.map((r) => (
                      <td key={r} className="py-3 px-4 text-center">
                        {w.allowedRoles.includes(r) ? <span className="text-emerald-400 font-bold">✓</span> : <span className="text-slate-700">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main ───────────────────────────────────────────────────────
type InternalView = "widgets" | "designer" | "access";

interface AdminPageProps {
  initialView?: "widgets" | "access";
}

export const AdminPage: FC<AdminPageProps> = ({ initialView = "widgets" }) => {
  const [view, setView] = useState<InternalView>(initialView);
  const [editingWidget, setEditingWidget] = useState<WidgetConfig | null>(null);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 py-3.5 border-b border-slate-800 bg-slate-900/40 shrink-0">
        <Settings size={15} className="text-blue-400" />
        <span className="text-white font-bold text-sm">Widget Designer</span>
        {view !== "designer" && (
          <div className="flex gap-1.5 ml-2">
            {([{ id: "widgets" as InternalView, label: "Library", icon: Layers }, { id: "access" as InternalView, label: "Access Matrix", icon: Shield }]).map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setView(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${view === id ? "bg-blue-500/10 border-blue-500/30 text-blue-400" : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-600"}`}>
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>
        )}
        {view === "designer" && (
          <p className="text-slate-500 text-xs ml-2">
            {editingWidget ? <><span className="text-slate-300 font-medium">{editingWidget.name}</span> — editing</> : "New Widget"}
          </p>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {view === "widgets" && <WidgetList onEdit={(w) => { setEditingWidget(w); setView("designer"); }} onCreate={() => { setEditingWidget(null); setView("designer"); }} />}
        {view === "designer" && <WidgetDesigner editWidget={editingWidget} onSaved={() => { setView("widgets"); setEditingWidget(null); }} onCancel={() => { setView("widgets"); setEditingWidget(null); }} />}
        {view === "access" && <AccessControlTab />}
      </div>
    </div>
  );
};
