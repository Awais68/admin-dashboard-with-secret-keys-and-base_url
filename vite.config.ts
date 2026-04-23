// =============================================================
// vite.config.ts
// Vite configuration — dev proxy to .NET Core API
// =============================================================

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const apiTarget = env.VITE_API_BASE_URL || "http://localhost:5000";

  return {
    plugins: [react()],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    server: {
      port: 3000,
      host: true,
      proxy: {
        // Proxy /api requests to .NET Core API during development
        // Change target per client deployment
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path, // keep /api prefix
          configure: (proxy) => {
            proxy.on("error", (err) => {
              console.error("[Proxy Error]", err.message);
            });
          },
        },
      },
    },

    build: {
      outDir: "dist",
      sourcemap: mode === "development",
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks: {
            // Split heavy vendor libraries into separate chunks
            "vendor-react":   ["react", "react-dom"],
            "vendor-query":   ["@tanstack/react-query"],
            "vendor-table":   ["@tanstack/react-table"],
            "vendor-charts":  ["recharts"],
            "vendor-monaco":  ["@monaco-editor/react"],
            "vendor-grid":    ["react-grid-layout"],
          },
        },
      },
    },

    preview: {
      port: 4173,
    },
  };
});
