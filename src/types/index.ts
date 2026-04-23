// =============================================================
// src/types/index.ts
// Central type definitions for SAP B1 Analytics Dashboard
// =============================================================

// ── Auth ──────────────────────────────────────────────────────
export interface LoginCredentials {
  username: string;
  password: string;
  clientKey: string; // X-Dashboard-Key per client
}

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  token: string;
  tokenExpiry: string; // ISO date
  clientKey: string;
  baseUrl: string; // configurable per client .NET API endpoint
}

export type UserRole = "CFO" | "Admin" | "Manager" | "Viewer";

// ── Widget Core ───────────────────────────────────────────────
export type WidgetType =
  | "kpi"
  | "bar"
  | "line"
  | "area"
  | "pie"
  | "donut"
  | "table";

export type SAPModule =
  | "Sales"
  | "Inventory"
  | "Finance"
  | "Purchasing"
  | "Production";

export type CommandType = "GET" | "POST" | "STORED_PROC";
export type AggregateFunction = "SUM" | "AVG" | "COUNT" | "MAX" | "MIN";

// Column mapping: SQL column → chart axis
export interface ColumnMapping {
  sqlColumn: string;        // e.g. "DocTotal"
  label: string;            // e.g. "Revenue"
  axis: "x" | "y" | "value" | "label" | "group";
  aggregate?: AggregateFunction;
  format?: "currency" | "number" | "percent" | "date" | "text";
  color?: string;
}

// The core widget metadata — stored in DB / returned by API
export interface WidgetConfig {
  id: string;
  name: string;
  description?: string;
  module: SAPModule;
  type: WidgetType;
  sqlQuery: string;
  commandType: CommandType;
  columnMappings: ColumnMapping[];
  allowedRoles: UserRole[];
  allowedUserIds?: string[];
  refreshIntervalSec?: number; // 0 = manual
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// ── Layout ────────────────────────────────────────────────────
// Mirrors react-grid-layout's Layout item
export interface LayoutItem {
  i: string;   // widget id
  x: number;   // grid column (0-11)
  y: number;   // grid row
  w: number;   // width in columns
  h: number;   // height in rows
  minW?: number;
  minH?: number;
  static?: boolean;
}

export interface DashboardLayout {
  id: string;
  userId: string;
  name: string;
  items: LayoutItem[];
  savedAt: string;
}

// ── API Responses ─────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errorCode?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Widget data from API (query result)
export interface WidgetDataRow {
  [key: string]: string | number | null;
}

export interface WidgetDataResponse {
  widgetId: string;
  rows: WidgetDataRow[];
  executedAt: string;
  rowCount: number;
  executionMs: number;
}

// SQL test result (for Admin sandbox)
export interface SqlTestResult {
  success: boolean;
  columns: string[];
  rows: WidgetDataRow[];
  executionMs: number;
  error?: string;
}

// ── Filters ───────────────────────────────────────────────────
export interface GlobalFilters {
  dateFrom: string;  // YYYY-MM-DD
  dateTo: string;
  branch?: string;
  warehouse?: string;
  currency?: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

// ── KPI Specific ──────────────────────────────────────────────
export interface KpiData {
  value: number | string;
  previousValue?: number | string;
  changePercent?: number;
  changeDirection?: "up" | "down" | "neutral";
  label: string;
  prefix?: string;  // e.g. "$"
  suffix?: string;  // e.g. "%"
  format: "currency" | "number" | "percent" | "text";
}

// ── Admin / Module Management ─────────────────────────────────
export interface SAPModuleConfig {
  id: string;
  name: SAPModule;
  description: string;
  icon: string;
  color: string;
  widgetCount: number;
}

// Form state for widget designer
export interface WidgetFormState {
  name: string;
  description: string;
  module: SAPModule;
  type: WidgetType;
  sqlQuery: string;
  commandType: CommandType;
  columnMappings: ColumnMapping[];
  allowedRoles: UserRole[];
  refreshIntervalSec: number;
}

// Validation errors
export type FormErrors = Partial<Record<keyof WidgetFormState | string, string>>;

// ── Drill-Down ────────────────────────────────────────────────
export interface DrillDownContext {
  widgetId: string;
  widgetName: string;
  clickedValue: string | number;
  clickedLabel: string;
  filterKey: string;
  rows: WidgetDataRow[];
}

// ── Toast / Notification ──────────────────────────────────────
export type ToastSeverity = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  message: string;
  severity: ToastSeverity;
}
