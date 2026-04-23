// =============================================================
// src/lib/apiClient.ts
// Centralized API layer — JWT + X-Dashboard-Key + configurable baseURL
// =============================================================

import type {
  ApiResponse,
  WidgetConfig,
  WidgetDataResponse,
  SqlTestResult,
  DashboardLayout,
  GlobalFilters,
  LoginCredentials,
  AuthUser,
  SAPModuleConfig,
  PaginatedResponse,
} from "../types";

// ── Config ────────────────────────────────────────────────────
// Per-client base URL — read from env or localStorage override
function getBaseUrl(): string {
  return (
    localStorage.getItem("sap_api_baseurl") ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api"
  );
}

function getToken(): string | null {
  return localStorage.getItem("sap_jwt_token");
}

function getSecretKey(): string | null {
  return localStorage.getItem("sap_client_key");
}

// ── Request Builder ───────────────────────────────────────────
interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = "GET", body, params } = options;

  // Build URL with query params
  const url = new URL(`${getBaseUrl()}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined) url.searchParams.set(key, String(val));
    });
  }

  // Build headers
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const secretKey = getSecretKey();
  if (secretKey) headers["X-Dashboard-Key"] = secretKey;

  try {
    const res = await fetch(url.toString(), {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    // Handle token expiry
    if (res.status === 401) {
      localStorage.removeItem("sap_jwt_token");
      window.dispatchEvent(new Event("auth:expired"));
      return { success: false, data: null as T, message: "Session expired" };
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      return {
        success: false,
        data: null as T,
        message: errData.message || `HTTP ${res.status}`,
        errorCode: errData.errorCode,
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Network error";
    return { success: false, data: null as T, message };
  }
}

// ── Auth API ──────────────────────────────────────────────────
export const authApi = {
  login: (creds: LoginCredentials) =>
    request<AuthUser>("/auth/login", { method: "POST", body: creds }),

  logout: () =>
    request<void>("/auth/logout", { method: "POST" }),

  refreshToken: () =>
    request<{ token: string; expiry: string }>("/auth/refresh", {
      method: "POST",
    }),

  validateKey: (key: string) =>
    request<{ valid: boolean; clientName: string }>("/auth/validate-key", {
      method: "POST",
      body: { key },
    }),
};

// ── Widget API ────────────────────────────────────────────────
export const widgetApi = {
  getAll: (module?: string) =>
    request<WidgetConfig[]>("/widgets", { params: { module } }),

  getById: (id: string) =>
    request<WidgetConfig>(`/widgets/${id}`),

  create: (payload: Omit<WidgetConfig, "id" | "createdAt" | "updatedAt" | "createdBy">) =>
    request<WidgetConfig>("/widgets", { method: "POST", body: payload }),

  update: (id: string, payload: Partial<WidgetConfig>) =>
    request<WidgetConfig>(`/widgets/${id}`, { method: "PUT", body: payload }),

  delete: (id: string) =>
    request<void>(`/widgets/${id}`, { method: "DELETE" }),

  // Fetch actual data using widget config + global filters
  getData: (widgetId: string, filters: GlobalFilters) =>
    request<WidgetDataResponse>(`/widgets/${widgetId}/data`, {
      method: "POST",
      body: { filters },
    }),

  // Admin: test SQL query in sandbox
  testSql: (sql: string, commandType: string) =>
    request<SqlTestResult>("/widgets/test-sql", {
      method: "POST",
      body: { sql, commandType },
    }),
};

// ── Layout API ────────────────────────────────────────────────
export const layoutApi = {
  get: (userId: string) =>
    request<DashboardLayout>(`/layouts/${userId}`),

  save: (layout: Omit<DashboardLayout, "savedAt">) =>
    request<DashboardLayout>("/layouts", { method: "POST", body: layout }),
};

// ── Module API ────────────────────────────────────────────────
export const moduleApi = {
  getAll: () =>
    request<SAPModuleConfig[]>("/modules"),

  create: (payload: Omit<SAPModuleConfig, "id" | "widgetCount">) =>
    request<SAPModuleConfig>("/modules", { method: "POST", body: payload }),

  delete: (id: string) =>
    request<void>(`/modules/${id}`, { method: "DELETE" }),
};

// ── Filter Options API ────────────────────────────────────────
export const filterApi = {
  getBranches: () =>
    request<{ value: string; label: string }[]>("/filters/branches"),

  getWarehouses: () =>
    request<{ value: string; label: string }[]>("/filters/warehouses"),

  getCurrencies: () =>
    request<{ value: string; label: string }[]>("/filters/currencies"),
};

// ── Config Utilities (per-client) ─────────────────────────────
export const clientConfig = {
  setBaseUrl: (url: string): void => {
    localStorage.setItem("sap_api_baseurl", url);
  },

  setSecretKey: (key: string): void => {
    localStorage.setItem("sap_client_key", key);
  },

  setToken: (token: string): void => {
    localStorage.setItem("sap_jwt_token", token);
  },

  clearAll: (): void => {
    localStorage.removeItem("sap_jwt_token");
    localStorage.removeItem("sap_client_key");
  },
};

export default request;
