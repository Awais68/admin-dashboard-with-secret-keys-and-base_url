// =============================================================
// src/pages/SettingsPage.tsx
// App settings — API config, client key, base URL, cache info
// =============================================================

import { FC, useState } from "react";
import {
  Globe, Key, RefreshCw, Save, Eye, EyeOff,
  CheckCircle, Database, Info, Cpu, Trash2,
} from "lucide-react";
import { useAuth } from "../store/AppContext";
import { clientConfig } from "../lib/apiClient";
import { useQueryClient } from "@tanstack/react-query";

// ── Section Card ───────────────────────────────────────────────
const Section: FC<{ title: string; subtitle?: string; children: React.ReactNode; icon: React.ElementType }> = ({
  title, subtitle, children, icon: Icon,
}) => (
  <div className="bg-slate-800/50 border border-slate-700/40 rounded-2xl overflow-hidden">
    <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-700/40 bg-slate-800/40">
      <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
        <Icon size={15} className="text-blue-400" />
      </div>
      <div>
        <p className="text-white text-sm font-semibold">{title}</p>
        {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
      </div>
    </div>
    <div className="p-5">{children}</div>
  </div>
);

// ── Field ──────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  mono?: boolean;
  hint?: string;
}

const Field: FC<FieldProps> = ({ label, value, onChange, type = "text", placeholder, mono, hint }) => {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        <input
          type={isPassword && !show ? "password" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all pr-${isPassword ? "10" : "3"} ${mono ? "font-mono text-xs" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
          >
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
      </div>
      {hint && <p className="text-slate-600 text-xs flex items-center gap-1"><Info size={10} />{hint}</p>}
    </div>
  );
};

// ── Main ──────────────────────────────────────────────────────
export const SettingsPage: FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();

  const [apiConfig, setApiConfig] = useState({
    baseUrl: localStorage.getItem("sap_api_baseurl") || "http://localhost:5000/api",
    clientKey: localStorage.getItem("sap_client_key") || "",
  });

  const [saved, setSaved] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  const saveApiConfig = () => {
    clientConfig.setBaseUrl(apiConfig.baseUrl);
    clientConfig.setSecretKey(apiConfig.clientKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearCache = () => {
    qc.clear();
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 2000);
  };

  const cacheEntries = qc.getQueryCache().getAll().length;

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-5">

        {/* API Configuration */}
        <Section title="API Configuration" subtitle="Per-client .NET Core API endpoint" icon={Globe}>
          <div className="space-y-4">
            <Field
              label=".NET API Base URL"
              value={apiConfig.baseUrl}
              onChange={(v) => setApiConfig((p) => ({ ...p, baseUrl: v }))}
              placeholder="http://localhost:5000/api"
              hint="Configurable per client deployment"
              mono
            />
            <Field
              label="X-Dashboard-Key (Secret)"
              type="password"
              value={apiConfig.clientKey}
              onChange={(v) => setApiConfig((p) => ({ ...p, clientKey: v }))}
              placeholder="SAP-B1-CLIENT-2024-XXX"
              hint="Sent as X-Dashboard-Key header in every request"
              mono
            />
            <button
              onClick={saveApiConfig}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition-colors shadow-lg shadow-blue-600/20"
            >
              {saved ? <CheckCircle size={14} /> : <Save size={14} />}
              {saved ? "Saved!" : "Save Configuration"}
            </button>
          </div>
        </Section>

        {/* Current User */}
        <Section title="Current Session" subtitle="Authenticated user details" icon={Key}>
          <div className="space-y-3">
            {[
              { label: "Username", value: user?.username ?? "—" },
              { label: "Full Name", value: user?.fullName ?? "—" },
              { label: "Role", value: user?.role ?? "—" },
              { label: "Token Expiry", value: user?.tokenExpiry ? new Date(user.tokenExpiry).toLocaleString() : "—" },
              { label: "Client Key", value: user?.clientKey ? `${user.clientKey.slice(0, 12)}...` : "—" },
              { label: "API Base URL", value: user?.baseUrl ?? "—" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-slate-700/30 last:border-0">
                <span className="text-slate-500 text-xs">{label}</span>
                <span className="text-slate-200 text-xs font-mono">{value}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Cache & Performance */}
        <Section title="Cache & Performance" subtitle="TanStack Query cache management" icon={Database}>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-900/60 rounded-xl border border-slate-700/40">
              <div className="flex items-center gap-2">
                <Cpu size={14} className="text-blue-400" />
                <span className="text-slate-300 text-xs">Active cache entries</span>
              </div>
              <span className="text-white text-sm font-bold font-mono">{cacheEntries}</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={clearCache}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400 border border-slate-600 text-slate-300 rounded-xl text-sm font-semibold transition-all"
              >
                {cacheCleared ? <CheckCircle size={14} /> : <Trash2 size={14} />}
                {cacheCleared ? "Cleared!" : "Clear Query Cache"}
              </button>
              <button
                onClick={() => qc.invalidateQueries()}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-300 rounded-xl text-sm font-semibold transition-all"
              >
                <RefreshCw size={14} />
                Refetch All
              </button>
            </div>
          </div>
        </Section>

        {/* System Info */}
        <Section title="System Information" subtitle="Build and runtime details" icon={Info}>
          <div className="space-y-2">
            {[
              { label: "Application", value: "SAP B1 Analytics Dashboard" },
              { label: "Version", value: "1.0.0" },
              { label: "Mode", value: import.meta.env.MODE },
              { label: "React", value: "18.3.x" },
              { label: "TanStack Query", value: "5.x" },
              { label: "Build", value: new Date().toLocaleDateString() },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-1.5 border-b border-slate-700/20 last:border-0">
                <span className="text-slate-500 text-xs">{label}</span>
                <span className="text-slate-300 text-xs font-mono">{value}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Danger Zone */}
        <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
          <p className="text-red-400 text-sm font-semibold mb-1">⚠ Danger Zone</p>
          <p className="text-slate-500 text-xs mb-4">
            Resetting will clear all saved layouts and preferences from localStorage.
          </p>
          <button
            onClick={() => {
              if (confirm("Reset all saved layouts and settings?")) {
                localStorage.removeItem("sap_layout");
                window.location.reload();
              }
            }}
            className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold transition-colors"
          >
            Reset All Layouts
          </button>
        </div>
      </div>
    </div>
  );
};
