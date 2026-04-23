// =============================================================
// src/pages/DashboardPage.tsx
// Executive dashboard — FilterBar + DashboardGrid
// =============================================================

import { FC } from "react";
import { FilterBar } from "../components/dashboard/FilterBar";
import { DashboardGrid } from "../components/dashboard/DashboardGrid";
import { useWidgets } from "../hooks/useWidgetData";
import { useAuth } from "../store/AppContext";

export const DashboardPage: FC = () => {
  const { user } = useAuth();
  const { data: widgets = [], isLoading } = useWidgets();

  // Role-based filter — only show widgets allowed for current user's role
  const allowedWidgets = widgets.filter(
    (w) => user && w.allowedRoles.includes(user.role)
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      <FilterBar />
      <div className="flex-1 overflow-y-auto p-5">
        {isLoading ? (
          <div className="grid grid-cols-12 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="col-span-4 h-40 rounded-xl bg-slate-800/40 animate-pulse"
                style={{ gridColumn: `span ${[3, 3, 3, 6, 6, 12][i]}` }}
              />
            ))}
          </div>
        ) : (
          <DashboardGrid widgets={allowedWidgets} />
        )}
      </div>
    </div>
  );
};
