// =============================================================
// src/components/dashboard/DashboardGrid.tsx
// react-grid-layout — draggable/resizable widget grid
// Install: npm i react-grid-layout @types/react-grid-layout
// =============================================================

import { FC } from "react";
// REAL USAGE: uncomment below + install react-grid-layout
// import { Responsive, WidthProvider, Layout } from "react-grid-layout";
// import "react-grid-layout/css/styles.css";
// import "react-resizable/css/styles.css";
// const ResponsiveGridLayout = WidthProvider(Responsive);

import type { WidgetConfig } from "../../types";
import { useDashboard } from "../../store/AppContext";
import { WidgetLoader } from "./WidgetLoader";

// ── Widget height map (in grid rows → px) ─────────────────────
const ROW_HEIGHT = 80; // px per grid row
const COLS = 12;

// ── Simulated CSS Grid Layout ─────────────────────────────────
// Replace this entire component body with react-grid-layout
// when running in the real project (see REAL USAGE comment above)

interface DashboardGridProps {
  widgets: WidgetConfig[];
}

export const DashboardGrid: FC<DashboardGridProps> = ({ widgets }) => {
  const { layout, setLayout } = useDashboard();

  // Build a map of widget id → layout item for quick lookup
  const layoutMap = Object.fromEntries(layout.map((item) => [item.i, item]));

  // Filter to only widgets user has in their layout
  // New widgets from API automatically appear if they're in layout items
  const visibleWidgets = widgets.filter((w) => layoutMap[w.id]);

  // ── REAL react-grid-layout usage ────────────────────────────
  // Replace the return below with:
  //
  // const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
  // const colsMap = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };
  //
  // return (
  //   <ResponsiveGridLayout
  //     className="layout"
  //     layouts={{ lg: layout }}
  //     breakpoints={breakpoints}
  //     cols={colsMap}
  //     rowHeight={ROW_HEIGHT}
  //     draggableHandle=".widget-drag-handle"
  //     onLayoutChange={(currentLayout) => setLayout(currentLayout)}
  //     margin={[16, 16]}
  //   >
  //     {visibleWidgets.map((w) => (
  //       <div key={w.id} className="widget-drag-handle cursor-move">
  //         <WidgetLoader config={w} />
  //       </div>
  //     ))}
  //   </ResponsiveGridLayout>
  // );

  // ── CSS Grid simulation (demo — same visual layout) ──────────
  return (
    <div
      className="relative w-full"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${COLS}, 1fr)`,
        gridAutoRows: `${ROW_HEIGHT}px`,
        gap: "16px",
      }}
    >
      {visibleWidgets.map((widget) => {
        const item = layoutMap[widget.id];
        if (!item) return null;

        return (
          <div
            key={widget.id}
            style={{
              gridColumn: `${item.x + 1} / span ${item.w}`,
              gridRow: `${item.y + 1} / span ${item.h}`,
            }}
          >
            <WidgetLoader config={widget} />
          </div>
        );
      })}

      {/* Empty state — when no widgets in layout */}
      {visibleWidgets.length === 0 && (
        <div
          className="flex flex-col items-center justify-center gap-3 text-center rounded-2xl border-2 border-dashed border-slate-700/40 p-12"
          style={{ gridColumn: "1 / -1", gridRow: "1 / 4" }}
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-center">
            <span className="text-2xl">📊</span>
          </div>
          <p className="text-slate-400 font-semibold">No widgets configured</p>
          <p className="text-slate-600 text-sm max-w-xs">
            Go to Admin → Widget Designer to create widgets and assign them to this dashboard.
          </p>
        </div>
      )}
    </div>
  );
};

// ── react-grid-layout CSS override (paste in index.css) ───────
/*
.react-grid-item.react-grid-placeholder {
  background: rgba(59, 130, 246, 0.15) !important;
  border: 2px dashed rgba(59, 130, 246, 0.4) !important;
  border-radius: 12px !important;
}
.react-resizable-handle {
  opacity: 0;
  transition: opacity 0.2s;
}
.react-grid-item:hover .react-resizable-handle {
  opacity: 1;
}
.react-resizable-handle::after {
  border-color: #3b82f6 !important;
}
*/
