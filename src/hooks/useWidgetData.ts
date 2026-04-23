// =============================================================
// src/hooks/useWidgetData.ts
// TanStack Query (React Query) hooks — data fetching layer
// =============================================================

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from "@tanstack/react-query";
import type {
  WidgetConfig,
  WidgetDataResponse,
  GlobalFilters,
  SAPModuleConfig,
  DashboardLayout,
  LayoutItem,
  SqlTestResult,
} from "../types";
import { widgetApi, layoutApi, moduleApi } from "../lib/apiClient";
import {
  FAKE_WIDGETS,
  FAKE_WIDGET_DATA,
  DEFAULT_LAYOUT,
  FAKE_MODULES,
  FAKE_SQL_RESULT,
} from "../lib/fakeData";

// ── Query Key Factory ─────────────────────────────────────────
export const queryKeys = {
  widgets: ["widgets"] as const,
  widget: (id: string) => ["widgets", id] as const,
  widgetData: (id: string, filters: GlobalFilters) =>
    ["widget-data", id, filters] as const,
  layout: (userId: string) => ["layout", userId] as const,
  modules: ["modules"] as const,
};

// ─────────────────────────────────────────────────────────────
// Widget Config Queries
// ─────────────────────────────────────────────────────────────

/** Fetch all widget configs (metadata) */
export function useWidgets(module?: string): UseQueryResult<WidgetConfig[]> {
  return useQuery({
    queryKey: [...queryKeys.widgets, module],
    queryFn: async () => {
      // DEMO — comment out and use real API:
      // const res = await widgetApi.getAll(module);
      // if (!res.success) throw new Error(res.message);
      // return res.data;
      await new Promise((r) => setTimeout(r, 400));
      return module && module !== "all"
        ? FAKE_WIDGETS.filter((w) => w.module === module)
        : FAKE_WIDGETS;
    },
    staleTime: 5 * 60 * 1000, // 5 min
  });
}

/** Fetch single widget config */
export function useWidget(id: string): UseQueryResult<WidgetConfig | undefined> {
  return useQuery({
    queryKey: queryKeys.widget(id),
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return FAKE_WIDGETS.find((w) => w.id === id);
    },
    enabled: !!id,
  });
}

// ─────────────────────────────────────────────────────────────
// Widget Data Query (actual SAP query result)
// ─────────────────────────────────────────────────────────────

/** Fetch data for a single widget — re-fetches when filters change */
export function useWidgetData(
  widgetId: string,
  filters: GlobalFilters,
  refreshIntervalSec = 0
): UseQueryResult<WidgetDataResponse> {
  return useQuery({
    queryKey: queryKeys.widgetData(widgetId, filters),
    queryFn: async (): Promise<WidgetDataResponse> => {
      // DEMO — replace with:
      // const res = await widgetApi.getData(widgetId, filters);
      // if (!res.success) throw new Error(res.message);
      // return res.data;
      await new Promise((r) => setTimeout(r, 300 + Math.random() * 400));
      return {
        widgetId,
        rows: FAKE_WIDGET_DATA[widgetId] ?? [],
        executedAt: new Date().toISOString(),
        rowCount: FAKE_WIDGET_DATA[widgetId]?.length ?? 0,
        executionMs: Math.round(20 + Math.random() * 80),
      };
    },
    enabled: !!widgetId,
    refetchInterval: refreshIntervalSec > 0 ? refreshIntervalSec * 1000 : false,
    staleTime: 30_000,
  });
}

// ─────────────────────────────────────────────────────────────
// Widget CRUD Mutations
// ─────────────────────────────────────────────────────────────

/** Create widget */
export function useCreateWidget(): UseMutationResult<
  WidgetConfig,
  Error,
  Omit<WidgetConfig, "id" | "createdAt" | "updatedAt" | "createdBy">
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      // DEMO
      await new Promise((r) => setTimeout(r, 800));
      const newWidget: WidgetConfig = {
        ...payload,
        id: `w${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: "admin",
      };
      return newWidget;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.widgets });
    },
  });
}

/** Update widget */
export function useUpdateWidget(): UseMutationResult<
  WidgetConfig,
  Error,
  { id: string; data: Partial<WidgetConfig> }
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      await new Promise((r) => setTimeout(r, 600));
      const existing = FAKE_WIDGETS.find((w) => w.id === id)!;
      return { ...existing, ...data, updatedAt: new Date().toISOString() };
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.widget(id) });
      qc.invalidateQueries({ queryKey: queryKeys.widgets });
    },
  });
}

/** Delete widget */
export function useDeleteWidget(): UseMutationResult<void, Error, string> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await new Promise((r) => setTimeout(r, 400));
      void widgetApi.delete(id); // fire real API when available
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.widgets });
    },
  });
}

// ─────────────────────────────────────────────────────────────
// Layout Query & Mutation
// ─────────────────────────────────────────────────────────────

export function useDashboardLayout(userId: string): UseQueryResult<DashboardLayout> {
  return useQuery({
    queryKey: queryKeys.layout(userId),
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      const saved = localStorage.getItem("sap_layout");
      if (saved) {
        return { ...DEFAULT_LAYOUT, items: JSON.parse(saved) as LayoutItem[] };
      }
      return DEFAULT_LAYOUT;
    },
    enabled: !!userId,
  });
}

export function useSaveLayout(): UseMutationResult<
  void,
  Error,
  { userId: string; items: LayoutItem[] }
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, items }) => {
      await layoutApi.save({ id: `layout_${userId}`, userId, name: "Default", items });
      localStorage.setItem("sap_layout", JSON.stringify(items));
    },
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.layout(userId) });
    },
  });
}

// ─────────────────────────────────────────────────────────────
// Module Query
// ─────────────────────────────────────────────────────────────

export function useModules(): UseQueryResult<SAPModuleConfig[]> {
  return useQuery({
    queryKey: queryKeys.modules,
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return FAKE_MODULES;
    },
    staleTime: 10 * 60 * 1000,
  });
}

// ─────────────────────────────────────────────────────────────
// SQL Test Mutation (Admin sandbox)
// ─────────────────────────────────────────────────────────────

export function useTestSql(): UseMutationResult<
  SqlTestResult,
  Error,
  { sql: string; commandType: string }
> {
  return useMutation({
    mutationFn: async ({ sql, commandType }) => {
      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 500));
      // DEMO — replace with: return (await widgetApi.testSql(sql, commandType)).data
      if (!sql.trim()) {
        return { success: false, columns: [], rows: [], executionMs: 0, error: "Query is empty" };
      }
      if (sql.toLowerCase().includes("drop") || sql.toLowerCase().includes("delete")) {
        return { success: false, columns: [], rows: [], executionMs: 0, error: "DDL/DML queries not allowed in sandbox" };
      }
      return FAKE_SQL_RESULT as SqlTestResult;
    },
  });
}
