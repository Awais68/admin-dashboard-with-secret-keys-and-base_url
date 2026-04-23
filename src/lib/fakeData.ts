// =============================================================
// src/lib/fakeData.ts
// Mock SAP B1 data — replace with real API calls in production
// =============================================================

import type {
  WidgetConfig,
  WidgetDataRow,
  DashboardLayout,
  SAPModuleConfig,
  AuthUser,
} from "../types";

// ── Demo User ─────────────────────────────────────────────────
export const DEMO_USER: AuthUser = {
  id: "u1",
  username: "admin",
  fullName: "Ahmed Raza (CFO)",
  role: "CFO",
  token: "demo_jwt_token_xyz",
  tokenExpiry: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
  clientKey: "SAP-B1-CLIENT-2024-DEMO",
  baseUrl: "http://localhost:5000/api",
};

// ── SAP Modules ───────────────────────────────────────────────
export const FAKE_MODULES: SAPModuleConfig[] = [
  { id: "m1", name: "Sales", description: "Sales orders, invoices & revenue", icon: "TrendingUp", color: "#3b82f6", widgetCount: 4 },
  { id: "m2", name: "Inventory", description: "Stock levels, movements & valuation", icon: "Package", color: "#f59e0b", widgetCount: 3 },
  { id: "m3", name: "Finance", description: "GL, AP/AR, cash flow & P&L", icon: "DollarSign", color: "#10b981", widgetCount: 3 },
  { id: "m4", name: "Purchasing", description: "POs, vendors & landed costs", icon: "ShoppingCart", color: "#8b5cf6", widgetCount: 2 },
];

// ── Widget Configs ────────────────────────────────────────────
export const FAKE_WIDGETS: WidgetConfig[] = [
  {
    id: "w1",
    name: "Total Revenue MTD",
    description: "Month-to-date revenue from all sales invoices",
    module: "Sales",
    type: "kpi",
    sqlQuery: "SELECT SUM(DocTotal) AS Revenue FROM OINV WHERE MONTH(DocDate) = MONTH(GETDATE()) AND CANCELED = 'N'",
    commandType: "GET",
    columnMappings: [{ sqlColumn: "Revenue", label: "Revenue MTD", axis: "value", format: "currency" }],
    allowedRoles: ["CFO", "Admin", "Manager"],
    refreshIntervalSec: 300,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w2",
    name: "Open AR Balance",
    description: "Total outstanding accounts receivable",
    module: "Finance",
    type: "kpi",
    sqlQuery: "SELECT SUM(Balance) AS ARBalance FROM OCRD WHERE CardType = 'C' AND Balance > 0",
    commandType: "GET",
    columnMappings: [{ sqlColumn: "ARBalance", label: "AR Balance", axis: "value", format: "currency" }],
    allowedRoles: ["CFO", "Admin"],
    refreshIntervalSec: 600,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w3",
    name: "Monthly Sales by Branch",
    description: "Revenue breakdown per branch for current month",
    module: "Sales",
    type: "bar",
    sqlQuery: "SELECT BPLName AS Branch, SUM(DocTotal) AS Revenue FROM OINV INNER JOIN OBPL ON OINV.BPL_IDAssigned = OBPL.BPLId WHERE MONTH(DocDate) = MONTH(GETDATE()) GROUP BY BPLName ORDER BY Revenue DESC",
    commandType: "GET",
    columnMappings: [
      { sqlColumn: "Branch", label: "Branch", axis: "x", format: "text" },
      { sqlColumn: "Revenue", label: "Revenue (USD)", axis: "y", format: "currency", color: "#3b82f6" },
    ],
    allowedRoles: ["CFO", "Admin", "Manager"],
    refreshIntervalSec: 300,
    createdAt: "2024-01-02T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w4",
    name: "Revenue Trend (6 Months)",
    description: "Monthly revenue line chart with prior year overlay",
    module: "Sales",
    type: "line",
    sqlQuery: "SELECT FORMAT(DocDate,'MMM yyyy') AS Month, SUM(DocTotal) AS Revenue FROM OINV WHERE DocDate >= DATEADD(MONTH,-6,GETDATE()) AND CANCELED='N' GROUP BY FORMAT(DocDate,'MMM yyyy'), YEAR(DocDate), MONTH(DocDate) ORDER BY YEAR(DocDate), MONTH(DocDate)",
    commandType: "GET",
    columnMappings: [
      { sqlColumn: "Month", label: "Month", axis: "x", format: "date" },
      { sqlColumn: "Revenue", label: "Revenue", axis: "y", format: "currency", color: "#3b82f6" },
    ],
    allowedRoles: ["CFO", "Admin", "Manager", "Viewer"],
    refreshIntervalSec: 600,
    createdAt: "2024-01-03T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w5",
    name: "Sales by Category",
    description: "Pie chart of revenue by item group",
    module: "Sales",
    type: "donut",
    sqlQuery: "SELECT ItmsGrpNam AS Category, SUM(INV1.LineTotal) AS Revenue FROM INV1 INNER JOIN OITM ON INV1.ItemCode = OITM.ItemCode INNER JOIN OITB ON OITM.ItmsGrpCod = OITB.ItmsGrpCod INNER JOIN OINV ON INV1.DocEntry = OINV.DocEntry WHERE OINV.CANCELED='N' GROUP BY ItmsGrpNam",
    commandType: "GET",
    columnMappings: [
      { sqlColumn: "Category", label: "Category", axis: "label", format: "text" },
      { sqlColumn: "Revenue", label: "Revenue", axis: "value", format: "currency" },
    ],
    allowedRoles: ["CFO", "Admin", "Manager"],
    refreshIntervalSec: 600,
    createdAt: "2024-01-04T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w6",
    name: "Top 10 Open Invoices",
    description: "Largest open A/R invoices pending payment",
    module: "Finance",
    type: "table",
    sqlQuery: "SELECT TOP 10 DocNum, CardName, DocDate, DueDate, DocTotal, PaidToDate, (DocTotal - PaidToDate) AS Balance FROM OINV WHERE CANCELED='N' AND DocStatus='O' ORDER BY Balance DESC",
    commandType: "GET",
    columnMappings: [
      { sqlColumn: "DocNum", label: "Invoice #", axis: "value", format: "number" },
      { sqlColumn: "CardName", label: "Customer", axis: "value", format: "text" },
      { sqlColumn: "DocDate", label: "Date", axis: "value", format: "date" },
      { sqlColumn: "DueDate", label: "Due Date", axis: "value", format: "date" },
      { sqlColumn: "DocTotal", label: "Total", axis: "value", format: "currency" },
      { sqlColumn: "Balance", label: "Balance", axis: "value", format: "currency" },
    ],
    allowedRoles: ["CFO", "Admin"],
    refreshIntervalSec: 60,
    createdAt: "2024-01-05T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w7",
    name: "Inventory Value by Warehouse",
    description: "Current stock valuation per warehouse",
    module: "Inventory",
    type: "bar",
    sqlQuery: "SELECT WhsName AS Warehouse, SUM(OnHand * AvgPrice) AS Value FROM OITW INNER JOIN OWHS ON OITW.WhsCode = OWHS.WhsCode INNER JOIN OITM ON OITW.ItemCode = OITM.ItemCode WHERE OITW.OnHand > 0 GROUP BY WhsName ORDER BY Value DESC",
    commandType: "GET",
    columnMappings: [
      { sqlColumn: "Warehouse", label: "Warehouse", axis: "x", format: "text" },
      { sqlColumn: "Value", label: "Stock Value (USD)", axis: "y", format: "currency", color: "#f59e0b" },
    ],
    allowedRoles: ["CFO", "Admin", "Manager"],
    refreshIntervalSec: 900,
    createdAt: "2024-01-06T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
  {
    id: "w8",
    name: "Gross Profit %",
    description: "Gross profit margin KPI",
    module: "Finance",
    type: "kpi",
    sqlQuery: "SELECT (SUM(GrssProfit) / NULLIF(SUM(DocTotal),0) * 100) AS GPPercent FROM OINV WHERE CANCELED='N' AND MONTH(DocDate) = MONTH(GETDATE())",
    commandType: "GET",
    columnMappings: [{ sqlColumn: "GPPercent", label: "Gross Profit %", axis: "value", format: "percent" }],
    allowedRoles: ["CFO", "Admin"],
    refreshIntervalSec: 300,
    createdAt: "2024-01-07T00:00:00Z",
    updatedAt: "2024-06-01T00:00:00Z",
    createdBy: "admin",
  },
];

// ── Fake Query Results ────────────────────────────────────────
export const FAKE_WIDGET_DATA: Record<string, WidgetDataRow[]> = {
  w1: [{ Revenue: 2847650 }],
  w2: [{ ARBalance: 1124330 }],
  w3: [
    { Branch: "Karachi", Revenue: 1240000 },
    { Branch: "Lahore", Revenue: 890000 },
    { Branch: "Islamabad", Revenue: 610000 },
    { Branch: "Faisalabad", Revenue: 340000 },
    { Branch: "Multan", Revenue: 210000 },
  ],
  w4: [
    { Month: "Jan 2024", Revenue: 1850000 },
    { Month: "Feb 2024", Revenue: 2100000 },
    { Month: "Mar 2024", Revenue: 1780000 },
    { Month: "Apr 2024", Revenue: 2450000 },
    { Month: "May 2024", Revenue: 2680000 },
    { Month: "Jun 2024", Revenue: 2847650 },
  ],
  w5: [
    { Category: "Electronics", Revenue: 980000 },
    { Category: "Raw Materials", Revenue: 720000 },
    { Category: "FMCG", Revenue: 560000 },
    { Category: "Machinery", Revenue: 420000 },
    { Category: "Chemicals", Revenue: 165000 },
  ],
  w6: [
    { DocNum: 4891, CardName: "TechPak Ltd", DocDate: "2024-05-12", DueDate: "2024-06-12", DocTotal: 345000, PaidToDate: 0, Balance: 345000 },
    { DocNum: 4856, CardName: "Global Trading Co", DocDate: "2024-05-08", DueDate: "2024-06-08", DocTotal: 290000, PaidToDate: 50000, Balance: 240000 },
    { DocNum: 4799, CardName: "Arif Industries", DocDate: "2024-04-22", DueDate: "2024-05-22", DocTotal: 215000, PaidToDate: 0, Balance: 215000 },
    { DocNum: 4901, CardName: "Sunrise Enterprises", DocDate: "2024-05-18", DueDate: "2024-06-18", DocTotal: 188000, PaidToDate: 50000, Balance: 138000 },
    { DocNum: 4778, CardName: "Al-Faisal Corp", DocDate: "2024-04-15", DueDate: "2024-05-15", DocTotal: 125000, PaidToDate: 0, Balance: 125000 },
  ],
  w7: [
    { Warehouse: "Main WH", Value: 4200000 },
    { Warehouse: "Lahore Store", Value: 1800000 },
    { Warehouse: "Karachi Depot", Value: 1200000 },
    { Warehouse: "Transit WH", Value: 450000 },
  ],
  w8: [{ GPPercent: 34.7 }],
};

// ── Default Layout ────────────────────────────────────────────
export const DEFAULT_LAYOUT: DashboardLayout = {
  id: "layout_u1",
  userId: "u1",
  name: "CFO Dashboard",
  savedAt: new Date().toISOString(),
  items: [
    { i: "w1", x: 0, y: 0, w: 3, h: 2, minW: 2, minH: 2 },
    { i: "w2", x: 3, y: 0, w: 3, h: 2, minW: 2, minH: 2 },
    { i: "w8", x: 6, y: 0, w: 3, h: 2, minW: 2, minH: 2 },
    { i: "w3", x: 0, y: 2, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "w4", x: 6, y: 2, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "w5", x: 0, y: 6, w: 4, h: 4, minW: 3, minH: 3 },
    { i: "w6", x: 4, y: 6, w: 8, h: 4, minW: 6, minH: 3 },
    { i: "w7", x: 0, y: 10, w: 12, h: 4, minW: 6, minH: 3 },
  ],
};

// ── SQL Test Result Mock ──────────────────────────────────────
export const FAKE_SQL_RESULT = {
  success: true,
  columns: ["DocNum", "CardName", "DocTotal", "DocDate"],
  rows: [
    { DocNum: 4901, CardName: "TechPak Ltd", DocTotal: 345000, DocDate: "2024-06-01" },
    { DocNum: 4902, CardName: "Global Trading", DocTotal: 180000, DocDate: "2024-06-02" },
    { DocNum: 4903, CardName: "Sunrise Corp", DocTotal: 95000, DocDate: "2024-06-03" },
  ],
  executionMs: 42,
};

// ── Fake Filter Options ───────────────────────────────────────
export const FAKE_BRANCHES = [
  { value: "all", label: "All Branches" },
  { value: "KHI", label: "Karachi" },
  { value: "LHE", label: "Lahore" },
  { value: "ISB", label: "Islamabad" },
  { value: "FSD", label: "Faisalabad" },
];

export const FAKE_WAREHOUSES = [
  { value: "all", label: "All Warehouses" },
  { value: "MAIN", label: "Main Warehouse" },
  { value: "LHR", label: "Lahore Store" },
  { value: "KHI-D", label: "Karachi Depot" },
];
