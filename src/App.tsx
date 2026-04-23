// =============================================================
// src/App.tsx
// Root shell — auth guard, sidebar, header, toast system, router
// =============================================================

import { useState, FC } from "react";
import {
  LayoutDashboard, Settings, LogOut, Shield,
  Zap, ChevronLeft, ChevronRight, Bell,
  X, CheckCircle, AlertTriangle, AlertCircle, Info,
} from "lucide-react";
import { AppProvider, useAuth, useDashboard } from "./store/AppContext";
import type { AppPage } from "./store/AppContext";
import type { ToastSeverity } from "./types";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AdminPage } from "./pages/AdminPage";
import { SettingsPage } from "./pages/SettingsPage";

// ─────────────────────────────────────────────────────────────
// TOAST CONTAINER
// ─────────────────────────────────────────────────────────────
const TOAST_CONFIG: Record<
  ToastSeverity,
  { border: string; text: string; bg: string; IconEl: FC }
> = {
  success: {
    bg: "bg-slate-900", border: "border-emerald-500/30", text: "text-emerald-300",
    IconEl: () => <CheckCircle size={14} className="text-emerald-400 shrink-0" />,
  },
  error: {
    bg: "bg-slate-900", border: "border-red-500/30", text: "text-red-300",
    IconEl: () => <AlertCircle size={14} className="text-red-400 shrink-0" />,
  },
  warning: {
    bg: "bg-slate-900", border: "border-amber-500/30", text: "text-amber-300",
    IconEl: () => <AlertTriangle size={14} className="text-amber-400 shrink-0" />,
  },
  info: {
    bg: "bg-slate-900", border: "border-blue-500/30", text: "text-blue-300",
    IconEl: () => <Info size={14} className="text-blue-400 shrink-0" />,
  },
};

const ToastContainer: FC = () => {
  const { toasts, removeToast } = useDashboard();
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-80 pointer-events-none">
      {toasts.map((toast) => {
        const cfg = TOAST_CONFIG[toast.severity];
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl shadow-black/40 text-sm font-medium pointer-events-auto ${cfg.bg} ${cfg.border} ${cfg.text}`}
          >
            <cfg.IconEl />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="opacity-50 hover:opacity-100 transition-opacity shrink-0"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────────
interface NavItemDef {
  id: AppPage;
  label: string;
  IconEl: FC<{ size: number; className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItemDef[] = [
  { id: "dashboard",      label: "Dashboard",        IconEl: LayoutDashboard },
  { id: "admin-widgets",  label: "Widget Designer",  IconEl: Settings,  adminOnly: true },
  { id: "admin-access",   label: "Access Control",   IconEl: Shield,    adminOnly: true },
  { id: "settings",       label: "Settings",         IconEl: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const Sidebar: FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const { user, logout } = useAuth();
  const { activePage, setActivePage } = useDashboard();

  const isAdmin = user?.role === "Admin" || user?.role === "CFO";
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside
      className={`relative flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 shrink-0 select-none overflow-visible ${
        collapsed ? "w-[60px]" : "w-[220px]"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-slate-800 overflow-hidden">
        <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30">
          <Zap size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-white text-xs font-bold leading-none tracking-wide">SAP B1</p>
            <p className="text-slate-500 text-[10px] mt-0.5 font-medium">Analytics</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {items.map(({ id, label, IconEl }) => {
          const isActive = activePage === id;
          return (
            <div key={id} className="relative group">
              <button
                onClick={() => setActivePage(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <IconEl size={15} className="shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
              {/* Tooltip (collapsed only) */}
              {collapsed && (
                <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-slate-800 border border-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                    {label}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="p-2 border-t border-slate-800 space-y-1">
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700/40 mb-1 overflow-hidden">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {user.fullName[0]}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate leading-none mb-0.5">
                {user.fullName.replace(/\s*\(.*\)/, "").trim()}
              </p>
              <p className="text-blue-400 text-[10px] font-medium">{user.role}</p>
            </div>
          </div>
        )}
        <div className="relative group">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/5 text-xs font-medium transition-all"
          >
            <LogOut size={14} className="shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
          {collapsed && (
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="bg-slate-800 border border-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                Sign Out
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-[52px] w-6 h-6 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center text-slate-500 hover:text-white hover:border-blue-500/50 transition-all shadow-md z-20"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
};

// ─────────────────────────────────────────────────────────────
// HEADER
// ─────────────────────────────────────────────────────────────
const PAGE_TITLES: Record<AppPage, string> = {
  dashboard:       "Executive Dashboard",
  "admin-widgets": "Widget Designer",
  "admin-modules": "Module Management",
  "admin-access":  "Access Control",
  settings:        "Settings",
};

const PAGE_SUBTITLES: Record<AppPage, string> = {
  dashboard:       "Real-time SAP Business One Analytics",
  "admin-widgets": "Create, edit and manage dashboard widgets",
  "admin-modules": "Organize SAP data source modules",
  "admin-access":  "Role-based widget access matrix",
  settings:        "Application and API configuration",
};

const NOTIFS = [
  { msg: "Widget 'Monthly Revenue' refreshed", time: "2m ago", dot: "bg-emerald-400" },
  { msg: "Layout saved successfully", time: "14m ago", dot: "bg-blue-400" },
  { msg: "AR Balance widget data updated", time: "1h ago", dot: "bg-amber-400" },
];

const Header: FC = () => {
  const { user } = useAuth();
  const { activePage } = useDashboard();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-900/70 backdrop-blur-sm shrink-0">
      <div>
        <h1 className="text-white font-bold text-sm leading-none">
          {PAGE_TITLES[activePage]}
        </h1>
        <p className="text-slate-600 text-xs mt-0.5">{PAGE_SUBTITLES[activePage]}</p>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Role badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <Shield size={11} className="text-blue-400" />
          <span className="text-blue-400 text-xs font-bold">{user?.role}</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-all"
          >
            <Bell size={14} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
          </button>
          {notifOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-20"
                onClick={() => setNotifOpen(false)}
              />
              <div className="absolute right-0 top-10 z-30 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-72 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <p className="text-white text-xs font-bold">Notifications</p>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="text-slate-500 hover:text-white transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
                {NOTIFS.map((n, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-slate-800/50 transition-colors border-b border-slate-800/50 last:border-0"
                  >
                    <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${n.dot}`} />
                    <div>
                      <p className="text-slate-200 text-xs leading-snug">{n.msg}</p>
                      <p className="text-slate-600 text-[10px] mt-0.5 font-mono">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-blue-600/25">
          {user?.fullName[0] ?? "U"}
        </div>
      </div>
    </header>
  );
};

// ─────────────────────────────────────────────────────────────
// PAGE ROUTER
// ─────────────────────────────────────────────────────────────
const PageRouter: FC = () => {
  const { activePage } = useDashboard();
  switch (activePage) {
    case "dashboard":      return <DashboardPage />;
    case "admin-widgets":  return <AdminPage initialView="widgets" />;
    case "admin-access":   return <AdminPage initialView="access" />;
    case "settings":       return <SettingsPage />;
    default:               return <DashboardPage />;
  }
};

// ─────────────────────────────────────────────────────────────
// AUTHENTICATED SHELL
// ─────────────────────────────────────────────────────────────
const AuthenticatedShell: FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((c) => !c)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 min-h-0 overflow-hidden">
          <PageRouter />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// AUTH GUARD + ROOT
// ─────────────────────────────────────────────────────────────
const AuthGuard: FC = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AuthenticatedShell /> : <LoginPage />;
};

export default function App() {
  return (
    <AppProvider>
      <AuthGuard />
    </AppProvider>
  );
}
