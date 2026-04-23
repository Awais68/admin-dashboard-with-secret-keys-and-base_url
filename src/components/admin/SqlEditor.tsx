// =============================================================
// src/components/admin/SqlEditor.tsx
// Monaco Editor SQL sandbox with test results panel
// Install: npm i @monaco-editor/react
// =============================================================

import { FC, useState, useRef } from "react";
// REAL USAGE: uncomment + install @monaco-editor/react
// import Editor, { Monaco } from "@monaco-editor/react";

import {
  Play, CheckCircle, XCircle, Clock, Copy, RotateCcw,
  AlertTriangle, ChevronDown,
} from "lucide-react";
import { useTestSql } from "../../hooks/useWidgetData";
import type { ColumnMapping, SqlTestResult } from "../../types";

// ── SQL Snippets ───────────────────────────────────────────────
const SAP_SNIPPETS = [
  {
    label: "Revenue MTD",
    sql: `SELECT SUM(DocTotal) AS Revenue
FROM OINV
WHERE MONTH(DocDate) = MONTH(GETDATE())
  AND CANCELED = 'N'`,
  },
  {
    label: "Top Customers",
    sql: `SELECT TOP 10 CardName, SUM(DocTotal) AS TotalSales
FROM OINV
WHERE CANCELED = 'N'
GROUP BY CardName
ORDER BY TotalSales DESC`,
  },
  {
    label: "Stock by Warehouse",
    sql: `SELECT WhsCode, ItemCode, OnHand, OnOrder
FROM OITW
WHERE OnHand > 0
ORDER BY OnHand DESC`,
  },
  {
    label: "Open POs",
    sql: `SELECT DocNum, CardName, DocDate, DocTotal
FROM OPOR
WHERE DocStatus = 'O'
  AND CANCELED = 'N'
ORDER BY DocDate DESC`,
  },
];

// ── SimpleEditor (fallback when Monaco not installed) ─────────
const SimpleEditor: FC<{
  value: string;
  onChange: (v: string) => void;
  height?: number;
}> = ({ value, onChange, height = 220 }) => (
  <textarea
    value={value}
    onChange={(e) => onChange(e.target.value)}
    spellCheck={false}
    style={{ height, fontFamily: '"JetBrains Mono", "Fira Code", monospace', fontSize: 13 }}
    className="w-full bg-slate-950 text-green-300 border-0 resize-none focus:outline-none p-4 leading-relaxed"
    placeholder="-- Write your SAP B1 SQL query here..."
  />
);

// ── Results Panel ─────────────────────────────────────────────
interface ResultsPanelProps {
  result: SqlTestResult | null;
  onMapColumns?: (columns: string[]) => void;
}

const ResultsPanel: FC<ResultsPanelProps> = ({ result, onMapColumns }) => {
  if (!result) {
    return (
      <div className="flex items-center justify-center h-32 text-slate-700 text-xs">
        Run a query to see results
      </div>
    );
  }

  if (!result.success) {
    return (
      <div className="p-4 flex items-start gap-3">
        <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-red-400 text-xs font-semibold mb-1">Query Error</p>
          <p className="text-red-300/70 text-xs font-mono">{result.error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Result meta */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-700/40 bg-slate-900/60 shrink-0">
        <CheckCircle size={13} className="text-emerald-400" />
        <span className="text-emerald-400 text-xs font-semibold">
          {result.rows.length} rows
        </span>
        <span className="text-slate-600 text-xs">•</span>
        <Clock size={11} className="text-slate-500" />
        <span className="text-slate-500 text-xs">{result.executionMs}ms</span>
        {onMapColumns && result.columns.length > 0 && (
          <button
            onClick={() => onMapColumns(result.columns)}
            className="ml-auto text-xs text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            Use these columns →
          </button>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80 sticky top-0">
              {result.columns.map((col) => (
                <th
                  key={col}
                  className="px-3 py-2 text-left text-slate-500 font-mono uppercase text-[10px] tracking-wider"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {result.rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-800/30">
                {result.columns.map((col) => (
                  <td key={col} className="px-3 py-2 text-slate-300 font-mono">
                    {String(row[col] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────
interface SqlEditorProps {
  value: string;
  onChange: (sql: string) => void;
  commandType?: string;
  onColumnsDetected?: (columns: string[]) => void;
  height?: number;
}

export const SqlEditor: FC<SqlEditorProps> = ({
  value,
  onChange,
  commandType = "GET",
  onColumnsDetected,
  height = 220,
}) => {
  const [testResult, setTestResult] = useState<SqlTestResult | null>(null);
  const [snippetOpen, setSnippetOpen] = useState(false);
  const { mutate: testSql, isPending } = useTestSql();

  const runQuery = () => {
    testSql(
      { sql: value, commandType },
      {
        onSuccess: (result) => {
          setTestResult(result);
          if (result.success && onColumnsDetected) {
            onColumnsDetected(result.columns);
          }
        },
      }
    );
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(value).catch(() => {});
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-700/50 overflow-hidden bg-slate-950">
      {/* Editor Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 border-b border-slate-700/40 shrink-0">
        {/* Traffic lights decoration */}
        <div className="flex gap-1.5 mr-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
        </div>
        <span className="text-slate-600 text-xs font-mono">query.sql</span>

        <div className="flex-1" />

        {/* Snippets */}
        <div className="relative">
          <button
            onClick={() => setSnippetOpen((o) => !o)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white text-xs transition-colors"
          >
            Snippets <ChevronDown size={11} />
          </button>
          {snippetOpen && (
            <div className="absolute right-0 top-8 z-20 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1.5 min-w-44">
              {SAP_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => { onChange(s.sql); setSnippetOpen(false); }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors font-medium"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={copyToClipboard}
          className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-500 hover:text-white transition-colors"
        >
          <Copy size={12} />
        </button>

        <button
          onClick={() => onChange("")}
          className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-500 hover:text-red-400 transition-colors"
        >
          <RotateCcw size={12} />
        </button>

        {/* Run button */}
        <button
          onClick={runQuery}
          disabled={isPending || !value.trim()}
          className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-colors shadow-lg shadow-emerald-600/20"
        >
          {isPending ? (
            <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Play size={11} className="fill-current" />
          )}
          {isPending ? "Running..." : "Run Query"}
        </button>
      </div>

      {/* MONACO EDITOR — uncomment when @monaco-editor/react is installed:
      <Editor
        height={height}
        defaultLanguage="sql"
        value={value}
        onChange={(v) => onChange(v ?? "")}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          fontFamily: '"JetBrains Mono", monospace',
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          automaticLayout: true,
          tabSize: 2,
          formatOnType: true,
          suggestOnTriggerCharacters: true,
        }}
        beforeMount={(monaco: Monaco) => {
          // Register SAP B1 table names as SQL completion suggestions
          monaco.languages.registerCompletionItemProvider("sql", {
            provideCompletionItems: () => ({
              suggestions: [
                "OINV","INV1","OQUT","QUT1","ORDR","RDR1","OPOR","POR1",
                "OITM","OITW","OCRD","OBPL","OWHS","OITB","OPRJ",
              ].map((table) => ({
                label: table,
                kind: monaco.languages.CompletionItemKind.Class,
                insertText: table,
                range: undefined as unknown as monaco.IRange,
              })),
            }),
          });
        }}
      /> */}

      {/* Fallback simple editor */}
      <SimpleEditor value={value} onChange={onChange} height={height} />

      {/* SQL Warning Banner */}
      {(value.toLowerCase().includes("drop") || value.toLowerCase().includes("delete")) && (
        <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border-t border-red-500/20">
          <AlertTriangle size={13} className="text-red-400" />
          <p className="text-red-400 text-xs font-medium">
            DDL/DML statements (DROP, DELETE) are blocked in sandbox mode
          </p>
        </div>
      )}

      {/* Results Panel */}
      <div className="border-t border-slate-700/40 min-h-24 max-h-56 overflow-auto">
        <ResultsPanel
          result={testResult}
          onMapColumns={onColumnsDetected}
        />
      </div>
    </div>
  );
};
