// =============================================================
// src/store/AppContext.tsx
// Auth + Dashboard global state — Context API
// =============================================================

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
  FC,
} from "react";
import type {
  AuthUser,
  GlobalFilters,
  LayoutItem,
  DrillDownContext,
  Toast,
  ToastSeverity,
} from "../types";
import { DEMO_USER, DEFAULT_LAYOUT } from "../lib/fakeData";
import { clientConfig } from "../lib/apiClient";

// ─────────────────────────────────────────────────────────────
// AUTH CONTEXT
// ─────────────────────────────────────────────────────────────
interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string, clientKey: string, baseUrl: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}

// ─────────────────────────────────────────────────────────────
// DASHBOARD CONTEXT
// ─────────────────────────────────────────────────────────────
interface DashboardContextValue {
  // Filters
  filters: GlobalFilters;
  setFilter: <K extends keyof GlobalFilters>(key: K, value: GlobalFilters[K]) => void;
  resetFilters: () => void;

  // Layout (react-grid-layout compatible)
  layout: LayoutItem[];
  setLayout: (items: LayoutItem[]) => void;
  saveLayout: () => Promise<void>;
  isSavingLayout: boolean;

  // Drill-down modal
  drillDown: DrillDownContext | null;
  openDrillDown: (ctx: DrillDownContext) => void;
  closeDrillDown: () => void;

  // Toast notifications
  toasts: Toast[];
  addToast: (message: string, severity?: ToastSeverity) => void;
  removeToast: (id: string) => void;

  // Active page
  activePage: AppPage;
  setActivePage: (page: AppPage) => void;
}

export type AppPage = "dashboard" | "admin-widgets" | "admin-modules" | "admin-access" | "settings";

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be inside DashboardProvider");
  return ctx;
}

// ─────────────────────────────────────────────────────────────
// DEFAULT FILTERS
// ─────────────────────────────────────────────────────────────
function getDefaultFilters(): GlobalFilters {
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    dateFrom: firstOfMonth.toISOString().split("T")[0],
    dateTo: today.toISOString().split("T")[0],
    branch: "all",
    warehouse: "all",
    currency: "USD",
  };
}

// ─────────────────────────────────────────────────────────────
// COMBINED PROVIDER
// ─────────────────────────────────────────────────────────────
export const AppProvider: FC<{ children: ReactNode }> = ({ children }) => {
  // ── Auth State ──────────────────────────────────────────────
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem("sap_user");
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [authLoading, setAuthLoading] = useState(false);

  // Listen for token expiry events (fired by apiClient)
  useEffect(() => {
    const handler = () => {
      setUser(null);
      localStorage.removeItem("sap_user");
      addToast("Session expired. Please log in again.", "warning");
    };
    window.addEventListener("auth:expired", handler);
    return () => window.removeEventListener("auth:expired", handler);
  }, []);

  const login = useCallback(
    async (username: string, password: string, clientKey: string, baseUrl: string): Promise<boolean> => {
      setAuthLoading(true);
      try {
        // DEMO MODE — replace with real API call
        await new Promise((r) => setTimeout(r, 1200));
        if (username === "admin" && password === "admin123") {
          const u: AuthUser = { ...DEMO_USER, clientKey, baseUrl };
          setUser(u);
          localStorage.setItem("sap_user", JSON.stringify(u));
          clientConfig.setSecretKey(clientKey);
          clientConfig.setBaseUrl(baseUrl);
          clientConfig.setToken(u.token);
          return true;
        }
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    clientConfig.clearAll();
    localStorage.removeItem("sap_user");
  }, []);

  // ── Dashboard State ─────────────────────────────────────────
  const [filters, setFilters] = useState<GlobalFilters>(getDefaultFilters);
  const [layout, setLayout] = useState<LayoutItem[]>(DEFAULT_LAYOUT.items);
  const [isSavingLayout, setIsSavingLayout] = useState(false);
  const [drillDown, setDrillDown] = useState<DrillDownContext | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activePage, setActivePage] = useState<AppPage>("dashboard");
  const toastCounter = useRef(0);

  const setFilter = useCallback(
    <K extends keyof GlobalFilters>(key: K, value: GlobalFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => setFilters(getDefaultFilters()), []);

  const addToast = useCallback((message: string, severity: ToastSeverity = "success") => {
    const id = `toast_${Date.now()}_${toastCounter.current++}`;
    setToasts((prev) => [...prev, { id, message, severity }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const saveLayout = useCallback(async () => {
    setIsSavingLayout(true);
    try {
      // DEMO — replace: await layoutApi.save({ id: ..., userId: user?.id, items: layout })
      await new Promise((r) => setTimeout(r, 600));
      localStorage.setItem("sap_layout", JSON.stringify(layout));
      addToast("Layout saved successfully");
    } catch {
      addToast("Failed to save layout", "error");
    } finally {
      setIsSavingLayout(false);
    }
  }, [layout, addToast]);

  // Load saved layout from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sap_layout");
      if (saved) setLayout(JSON.parse(saved));
    } catch {}
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading: authLoading, login, logout }}
    >
      <DashboardContext.Provider
        value={{
          filters, setFilter, resetFilters,
          layout, setLayout, saveLayout, isSavingLayout,
          drillDown, openDrillDown: setDrillDown, closeDrillDown: () => setDrillDown(null),
          toasts, addToast, removeToast,
          activePage, setActivePage,
        }}
      >
        {children}
      </DashboardContext.Provider>
    </AuthContext.Provider>
  );
};
