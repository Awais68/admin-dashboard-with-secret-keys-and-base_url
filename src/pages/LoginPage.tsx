// =============================================================
// src/pages/LoginPage.tsx
// Login — credentials + client key + .NET API base URL config
// =============================================================

import { FC, useState, FormEvent } from "react";
import { Eye, EyeOff, Zap, Globe, Key, User, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "../store/AppContext";

// ── Input Field ───────────────────────────────────────────────
interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: React.ElementType;
  error?: string;
}

const Field: FC<FieldProps> = ({ label, icon: Icon, error, ...props }) => {
  const [show, setShow] = useState(false);
  const isPassword = props.type === "password";

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        <Icon
          size={14}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          {...props}
          type={isPassword && show ? "text" : props.type}
          className={`w-full pl-9 pr-${isPassword ? "10" : "3"} py-2.5 bg-slate-900 border rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all ${
            error ? "border-red-500/50" : "border-slate-700"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-red-400 text-xs flex items-center gap-1">
          <AlertCircle size={10} /> {error}
        </p>
      )}
    </div>
  );
};

// ── Main ──────────────────────────────────────────────────────
export const LoginPage: FC = () => {
  const { login, isLoading } = useAuth();

  const [creds, setCreds] = useState({
    username: "admin",
    password: "admin123",
    clientKey: "SAP-B1-CLIENT-2024-DEMO",
    baseUrl: "http://localhost:5000/api",
  });

  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const ok = await login(
      creds.username,
      creds.password,
      creds.clientKey,
      creds.baseUrl
    );
    if (!ok) setError("Invalid credentials or client key");
  };

  const patch = (key: keyof typeof creds, value: string) =>
    setCreds((p) => ({ ...p, [key]: value }));

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-blue-400/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-600/30 mb-4">
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            SAP B1 Analytics
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Executive Dashboard Platform
          </p>
        </div>

        {/* Card */}
        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              label="Username"
              icon={User}
              type="text"
              value={creds.username}
              onChange={(e) => patch("username", e.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
            <Field
              label="Password"
              icon={Lock}
              type="password"
              value={creds.password}
              onChange={(e) => patch("password", e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />

            {/* Advanced toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="text-slate-500 text-xs hover:text-blue-400 transition-colors underline underline-offset-2"
            >
              {showAdvanced ? "Hide" : "Show"} API Configuration
            </button>

            {showAdvanced && (
              <div className="space-y-4 pt-1 border-t border-slate-800">
                <p className="text-slate-500 text-xs">
                  Configure the client-specific .NET API endpoint and secret key.
                </p>
                <Field
                  label="X-Dashboard-Key (Secret)"
                  icon={Key}
                  type="text"
                  value={creds.clientKey}
                  onChange={(e) => patch("clientKey", e.target.value)}
                  placeholder="SAP-B1-CLIENT-2024-XXX"
                  autoComplete="off"
                />
                <Field
                  label=".NET API Base URL"
                  icon={Globe}
                  type="url"
                  value={creds.baseUrl}
                  onChange={(e) => patch("baseUrl", e.target.value)}
                  placeholder="http://localhost:5000/api"
                  autoComplete="off"
                />
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle size={14} className="text-red-400 shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-blue-600/30 mt-2"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-5 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl">
            <p className="text-slate-500 text-xs text-center">
              Demo: <span className="text-slate-300 font-mono">admin</span> /{" "}
              <span className="text-slate-300 font-mono">admin123</span>
            </p>
          </div>
        </div>

        <p className="text-slate-700 text-xs text-center mt-6">
          SAP B1 Analytics Dashboard v1.0 • Frontend Only Mode
        </p>
      </div>
    </div>
  );
};
