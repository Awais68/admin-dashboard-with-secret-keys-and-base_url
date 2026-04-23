// =============================================================
// src/components/admin/WidgetDesigner.tsx
// Admin Widget Creator — metadata + SQL editor + column mapper + RBAC
// =============================================================

import { FC, useState, useEffect } from "react";
import {
  Plus, Trash2, GripVertical, Save, X, ChevronRight,
  BarChart2, LineChart, PieChart, Table2, TrendingUp,
  AlertCircle, CheckCircle,
} from "lucide-react";
import type {
  WidgetConfig, WidgetFormState, FormErrors,
  WidgetType, SAPModule, CommandType, UserRole,
  ColumnMapping, AggregateFunction,
} from "../../types";
import { useCreateWidget, useUpdateWidget } from "../../hooks/useWidgetData";
import { useDashboard } from "../../store/AppContext";
import { SqlEditor } from "./SqlEditor";

// ── Constants ─────────────────────────────────────────────────
const WIDGET_TYPES: { value: WidgetType; label: string; icon: React.ElementType }[] = [
  { value: "kpi", label: "KPI Card", icon: TrendingUp },
  { value: "bar", label: "Bar Chart", icon: BarChart2 },
  { value: "line", label: "Line Chart", icon: LineChart },
  { value: "area", label: "Area Chart", icon: LineChart },
  { value: "pie", label: "Pie Chart", icon: PieChart },
  { value: "donut", label: "Donut Chart", icon: PieChart },
  { value: "table", label: "Data Table", icon: Table2 },
];

const SAP_MODULES: SAPModule[] = ["Sales", "Inventory", "Finance", "Purchasing", "Production"];
const CMD_TYPES: CommandType[] = ["GET", "POST", "STORED_PROC"];
const ROLES: UserRole[] = ["CFO", "Admin", "Manager", "Viewer"];
const FORMATS = ["text", "number", "currency", "percent", "date"];
const AGGREGATES: AggregateFunction[] = ["SUM", "AVG", "COUNT", "MAX", "MIN"];
const AXIS_OPTIONS = ["x", "y", "value", "label", "group"] as const;

// ── Default state ─────────────────────────────────────────────
function defaultForm(): WidgetFormState {
  return {
    name: "",
    description: "",
    module: "Sales",
    type: "kpi",
    sqlQuery: "",
    commandType: "GET",
    columnMappings: [],
    allowedRoles: ["Admin"],
    refreshIntervalSec: 300,
  };
}

// ── Primitive inputs ──────────────────────────────────────────
const Label: FC<{ children: React.ReactNode; required?: boolean }> = ({ children, required }) => (
  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
    {children}{required && <span className="text-red-400 ml-1">*</span>}
  </label>
);

const FieldError: FC<{ msg?: string }> = ({ msg }) =>
  msg ? (
    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
      <AlertCircle size={10} /> {msg}
    </p>
  ) : null;

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}
const Input: FC<InputProps> = ({ error, ...props }) => (
  <>
    <input
      {...props}
      className={`w-full px-3 py-2 bg-slate-900 border rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all ${error ? "border-red-500/50" : "border-slate-700"}`}
    />
    <FieldError msg={error} />
  </>
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  options: { value: string; label: string }[];
}
const Select: FC<SelectProps> = ({ error, options, ...props }) => (
  <>
    <select
      {...props}
      className={`w-full px-3 py-2 bg-slate-900 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all appearance-none ${error ? "border-red-500/50" : "border-slate-700"}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-slate-900">{o.label}</option>
      ))}
    </select>
    <FieldError msg={error} />
  </>
);

// ── Column Mapper ─────────────────────────────────────────────
interface ColumnMapperProps {
  mappings: ColumnMapping[];
  availableColumns: string[];
  onChange: (mappings: ColumnMapping[]) => void;
  widgetType: WidgetType;
}

const ColumnMapper: FC<ColumnMapperProps> = ({
  mappings, availableColumns, onChange, widgetType,
}) => {
  const addMapping = () => {
    const newMapping: ColumnMapping = {
      sqlColumn: availableColumns[0] ?? "",
      label: "",
      axis: widgetType === "kpi" ? "value" : widgetType === "pie" || widgetType === "donut" ? "label" : "x",
      format: "text",
    };
    onChange([...mappings, newMapping]);
  };

  const updateMapping = (i: number, patch: Partial<ColumnMapping>) => {
    onChange(mappings.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));
  };

  const removeMapping = (i: number) => {
    onChange(mappings.filter((_, idx) => idx !== i));
  };

  return (
    <div className="space-y-3">
      {mappings.map((m, i) => (
        <div key={i} className="flex items-start gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-700/40">
          <GripVertical size={14} className="text-slate-600 mt-2.5 shrink-0 cursor-grab" />
          <div className="grid grid-cols-2 gap-2 flex-1 sm:grid-cols-4">
            {/* SQL Column */}
            <div>
              <Label>SQL Column</Label>
              {availableColumns.length > 0 ? (
                <select
                  value={m.sqlColumn}
                  onChange={(e) => updateMapping(i, { sqlColumn: e.target.value, label: m.label || e.target.value })}
                  className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/40 appearance-none"
                >
                  {availableColumns.map((col) => (
                    <option key={col} value={col} className="bg-slate-800">{col}</option>
                  ))}
                </select>
              ) : (
                <input
                  value={m.sqlColumn}
                  onChange={(e) => updateMapping(i, { sqlColumn: e.target.value })}
                  placeholder="ColumnName"
                  className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs focus:outline-none font-mono"
                />
              )}
            </div>
            {/* Label */}
            <div>
              <Label>Display Label</Label>
              <input
                value={m.label}
                onChange={(e) => updateMapping(i, { label: e.target.value })}
                placeholder="Revenue"
                className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs focus:outline-none"
              />
            </div>
            {/* Axis */}
            <div>
              <Label>Axis / Role</Label>
              <select
                value={m.axis}
                onChange={(e) => updateMapping(i, { axis: e.target.value as ColumnMapping["axis"] })}
                className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs focus:outline-none appearance-none"
              >
                {AXIS_OPTIONS.map((a) => (
                  <option key={a} value={a} className="bg-slate-800">{a}</option>
                ))}
              </select>
            </div>
            {/* Format */}
            <div>
              <Label>Format</Label>
              <select
                value={m.format ?? "text"}
                onChange={(e) => updateMapping(i, { format: e.target.value as ColumnMapping["format"] })}
                className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs focus:outline-none appearance-none"
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f} className="bg-slate-800 capitalize">{f}</option>
                ))}
              </select>
            </div>
          </div>
          {/* Color picker for y-axis */}
          {(m.axis === "y" || m.axis === "value") && (
            <div className="flex items-center gap-1 mt-6 shrink-0">
              <input
                type="color"
                value={m.color ?? "#3b82f6"}
                onChange={(e) => updateMapping(i, { color: e.target.value })}
                className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                title="Series color"
              />
            </div>
          )}
          <button
            onClick={() => removeMapping(i)}
            className="mt-6 w-7 h-7 flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors shrink-0"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addMapping}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-slate-700 hover:border-blue-500/40 text-slate-500 hover:text-blue-400 rounded-xl text-xs font-semibold transition-all"
      >
        <Plus size={13} /> Add Column Mapping
      </button>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────
interface WidgetDesignerProps {
  editWidget?: WidgetConfig | null;
  onSaved: () => void;
  onCancel: () => void;
}

export const WidgetDesigner: FC<WidgetDesignerProps> = ({
  editWidget, onSaved, onCancel,
}) => {
  const { addToast } = useDashboard();
  const isEdit = !!editWidget;

  const [form, setForm] = useState<WidgetFormState>(
    editWidget
      ? {
          name: editWidget.name,
          description: editWidget.description ?? "",
          module: editWidget.module,
          type: editWidget.type,
          sqlQuery: editWidget.sqlQuery,
          commandType: editWidget.commandType,
          columnMappings: editWidget.columnMappings,
          allowedRoles: editWidget.allowedRoles,
          refreshIntervalSec: editWidget.refreshIntervalSec ?? 300,
        }
      : defaultForm()
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [detectedColumns, setDetectedColumns] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState<0 | 1 | 2 | 3>(0);

  const { mutate: createWidget, isPending: isCreating } = useCreateWidget();
  const { mutate: updateWidget, isPending: isUpdating } = useUpdateWidget();
  const isSaving = isCreating || isUpdating;

  const patch = <K extends keyof WidgetFormState>(key: K, value: WidgetFormState[K]) =>
    setForm((p) => ({ ...p, [key]: value }));

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = "Widget name is required";
    if (!form.sqlQuery.trim()) e.sqlQuery = "SQL query is required";
    if (form.columnMappings.length === 0) e.columnMappings = "Add at least one column mapping";
    if (form.allowedRoles.length === 0) e.allowedRoles = "Select at least one role";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      setActiveStep(0); // jump to first error step
      return;
    }
    const payload = { ...form };

    if (isEdit && editWidget) {
      updateWidget(
        { id: editWidget.id, data: payload },
        {
          onSuccess: () => { addToast("Widget updated!"); onSaved(); },
          onError: () => addToast("Failed to update widget", "error"),
        }
      );
    } else {
      createWidget(payload as WidgetConfig, {
        onSuccess: () => { addToast("Widget created!"); onSaved(); },
        onError: () => addToast("Failed to create widget", "error"),
      });
    }
  };

  // Step tabs
  const steps = ["Metadata", "SQL Query", "Column Mapping", "Access Control"];

  return (
    <div className="flex flex-col h-full">
      {/* Step Nav */}
      <div className="flex items-center gap-0 border-b border-slate-700/50 shrink-0 px-6">
        {steps.map((s, i) => (
          <button
            key={s}
            onClick={() => setActiveStep(i as 0 | 1 | 2 | 3)}
            className={`flex items-center gap-2 px-4 py-3.5 text-xs font-semibold border-b-2 transition-all -mb-px ${
              activeStep === i
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                activeStep === i ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-400"
              }`}
            >
              {i + 1}
            </span>
            {s}
          </button>
        ))}
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Step 0: Metadata */}
        {activeStep === 0 && (
          <div className="space-y-5 max-w-xl">
            <div>
              <Label required>Widget Name</Label>
              <Input
                value={form.name}
                onChange={(e) => patch("name", e.target.value)}
                placeholder="e.g. Monthly Revenue"
                error={errors.name}
              />
            </div>
            <div>
              <Label>Description</Label>
              <textarea
                value={form.description}
                onChange={(e) => patch("description", e.target.value)}
                rows={2}
                placeholder="Brief description of this widget..."
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label required>SAP Module</Label>
                <Select
                  value={form.module}
                  onChange={(e) => patch("module", e.target.value as SAPModule)}
                  options={SAP_MODULES.map((m) => ({ value: m, label: m }))}
                />
              </div>
              <div>
                <Label required>Command Type</Label>
                <Select
                  value={form.commandType}
                  onChange={(e) => patch("commandType", e.target.value as CommandType)}
                  options={CMD_TYPES.map((c) => ({ value: c, label: c }))}
                />
              </div>
            </div>
            <div>
              <Label required>Widget Type</Label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {WIDGET_TYPES.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => patch("type", value)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                      form.type === value
                        ? "bg-blue-500/10 border-blue-500/40 text-blue-400"
                        : "bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300"
                    }`}
                  >
                    <Icon size={16} />
                    {label.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Auto-Refresh (seconds)</Label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={3600}
                  step={60}
                  value={form.refreshIntervalSec}
                  onChange={(e) => patch("refreshIntervalSec", parseInt(e.target.value))}
                  className="flex-1 accent-blue-500"
                />
                <span className="text-white text-xs font-mono w-20 text-right">
                  {form.refreshIntervalSec === 0 ? "Manual" : `${form.refreshIntervalSec}s`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: SQL Query */}
        {activeStep === 1 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-slate-400 text-xs">
                Write a SAP B1 SQL query. Click <strong className="text-emerald-400">Run Query</strong> to test.
              </p>
              <button
                onClick={() => setActiveStep(2)}
                className="text-xs text-blue-400 flex items-center gap-1 hover:text-blue-300"
              >
                Next: Map Columns <ChevronRight size={12} />
              </button>
            </div>
            <SqlEditor
              value={form.sqlQuery}
              onChange={(sql) => patch("sqlQuery", sql)}
              commandType={form.commandType}
              onColumnsDetected={(cols) => {
                setDetectedColumns(cols);
                // Auto-create mappings if empty
                if (form.columnMappings.length === 0) {
                  patch(
                    "columnMappings",
                    cols.map((col, i) => ({
                      sqlColumn: col,
                      label: col,
                      axis: (i === 0 ? "x" : "y") as ColumnMapping["axis"],
                      format: "text" as const,
                    }))
                  );
                }
              }}
              height={260}
            />
            {errors.sqlQuery && <FieldError msg={errors.sqlQuery} />}
          </div>
        )}

        {/* Step 2: Column Mapping */}
        {activeStep === 2 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-xs">
              Map SQL result columns to chart axes. Run the query first to auto-detect columns.
            </p>
            {detectedColumns.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <CheckCircle size={13} className="text-emerald-400" />
                <p className="text-emerald-400 text-xs">
                  {detectedColumns.length} columns detected:{" "}
                  <span className="font-mono">{detectedColumns.join(", ")}</span>
                </p>
              </div>
            )}
            <ColumnMapper
              mappings={form.columnMappings}
              availableColumns={detectedColumns}
              onChange={(mappings) => patch("columnMappings", mappings)}
              widgetType={form.type}
            />
            {errors.columnMappings && <FieldError msg={errors.columnMappings} />}
          </div>
        )}

        {/* Step 3: Access Control */}
        {activeStep === 3 && (
          <div className="space-y-5 max-w-md">
            <div>
              <Label required>Allowed Roles</Label>
              <div className="flex gap-2 flex-wrap">
                {ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      const next = form.allowedRoles.includes(role)
                        ? form.allowedRoles.filter((r) => r !== role)
                        : [...form.allowedRoles, role];
                      patch("allowedRoles", next);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                      form.allowedRoles.includes(role)
                        ? "bg-blue-500 border-blue-500 text-white"
                        : "bg-slate-900 border-slate-700 text-slate-400 hover:border-blue-500/40"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              {errors.allowedRoles && <FieldError msg={errors.allowedRoles} />}
            </div>
            <div className="p-4 bg-slate-800/60 border border-slate-700/40 rounded-xl space-y-2">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Summary</p>
              {[
                { label: "Name", value: form.name || "—" },
                { label: "Module", value: form.module },
                { label: "Type", value: form.type.toUpperCase() },
                { label: "Command", value: form.commandType },
                { label: "Refresh", value: form.refreshIntervalSec === 0 ? "Manual" : `${form.refreshIntervalSec}s` },
                { label: "Columns", value: `${form.columnMappings.length} mapped` },
                { label: "Roles", value: form.allowedRoles.join(", ") || "None" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-slate-200 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-800 shrink-0">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          <X size={14} /> Cancel
        </button>
        <div className="flex-1" />
        {activeStep < 3 ? (
          <button
            onClick={() => setActiveStep((s) => (s + 1) as 0 | 1 | 2 | 3)}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Next <ChevronRight size={14} />
          </button>
        ) : null}
        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-colors shadow-lg shadow-blue-600/20"
        >
          {isSaving ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Save size={14} />
          )}
          {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Create Widget"}
        </button>
      </div>
    </div>
  );
};
