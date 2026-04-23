# SAP B1 Analytics Dashboard

Executive-grade, metadata-driven analytics frontend for SAP Business One (SQL Version) via a .NET Core API.

---

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set environment variables
cp .env.example .env.local
# Edit .env.local with your .NET API URL

# 3. Start dev server
npm run dev
```

Default login: `admin` / `admin123`

---

## 🏗 Project Structure

```
src/
├── types/
│   └── index.ts              — All TypeScript interfaces
├── lib/
│   ├── apiClient.ts          — JWT + X-Dashboard-Key + configurable baseURL
│   └── fakeData.ts           — Mock SAP B1 data (replace with real API)
├── store/
│   └── AppContext.tsx         — Auth + Dashboard state (Context API)
├── hooks/
│   └── useWidgetData.ts      — TanStack Query hooks (CRUD, layout, SQL test)
├── components/
│   ├── ui/
│   │   ├── KpiCard.tsx       — KPI card with trend indicator
│   │   ├── ChartContainer.tsx — Bar/Line/Area/Pie/Donut (Recharts)
│   │   └── DataTable.tsx     — TanStack Table + sort + CSV export
│   ├── dashboard/
│   │   ├── FilterBar.tsx     — Date presets, branch, warehouse, Save Layout
│   │   ├── WidgetLoader.tsx  — Component factory (JSON config → widget)
│   │   └── DashboardGrid.tsx — react-grid-layout integration
│   └── admin/
│       ├── SqlEditor.tsx     — Monaco Editor + SAP B1 snippets + test runner
│       └── WidgetDesigner.tsx — 4-step form: Metadata→SQL→Mapping→Access
├── pages/
│   ├── LoginPage.tsx         — Client key + baseURL + JWT auth
│   ├── DashboardPage.tsx     — Executive view with role-based widget filter
│   ├── AdminPage.tsx         — Widget CRUD + Access Control matrix
│   └── SettingsPage.tsx      — API config, cache management, session info
├── App.tsx                   — Auth guard + sidebar + header + router
├── main.tsx                  — React 18 + TanStack Query setup
└── index.css                 — Tailwind + IBM Plex fonts + RGL overrides
```

---

## 🔑 Security Architecture

| Concern | Implementation |
|---------|---------------|
| JWT Auth | `Authorization: Bearer <token>` on every request |
| Secret Key | `X-Dashboard-Key: <key>` per-client SaaS handshake |
| Token Expiry | `auth:expired` event → auto-logout |
| Role-based Access | Widgets filtered by `user.role` on frontend |
| Per-client API | `localStorage` override + `VITE_API_BASE_URL` env |

---

## 🌐 Connecting to Your .NET Core API

### 1. Set the Base URL
```bash
# .env.local
VITE_API_BASE_URL=http://your-client-server:5000/api
```

Or set it at runtime in Settings page → API Configuration.

### 2. Replace fake data with real calls

In `src/hooks/useWidgetData.ts`, uncomment the real API calls:

```typescript
// BEFORE (demo mode):
await new Promise((r) => setTimeout(r, 400));
return FAKE_WIDGETS;

// AFTER (production):
const res = await widgetApi.getAll(module);
if (!res.success) throw new Error(res.message);
return res.data;
```

### 3. Expected .NET API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Returns JWT + user info |
| GET | `/api/widgets` | All widget configs |
| POST | `/api/widgets/:id/data` | Execute widget SQL with filters |
| POST | `/api/widgets/test-sql` | SQL sandbox test |
| POST | `/api/layouts` | Save dashboard layout |
| GET | `/api/layouts/:userId` | Load saved layout |

---

## 📦 Enabling Optional Packages

### react-grid-layout (Draggable Widgets)

```bash
npm install react-grid-layout @types/react-grid-layout
```

In `DashboardGrid.tsx`, uncomment the `ResponsiveGridLayout` block.

### Monaco Editor (SQL IDE)

```bash
npm install @monaco-editor/react
```

In `SqlEditor.tsx`, uncomment the `<Editor>` block.

---

## 🏢 Adding a New Widget Type

1. Add the type to `WidgetType` in `src/types/index.ts`
2. Create `src/components/ui/YourWidget.tsx`
3. Register it in `WidgetLoader.tsx`:

```typescript
// Before the renderContent function:
const widgetComponents = {
  kpi: KpiCard,
  chart: ChartContainer,
  table: DataTable,
  your_type: YourWidget,  // ← add here
};
```

No other changes needed — it appears automatically in the designer and dashboard.

---

## 🧪 Dev Credentials

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | CFO (all access) |

---

## 📋 Tech Stack

| Layer | Library | Version |
|-------|---------|---------|
| UI Framework | React | 18.x |
| Language | TypeScript | 5.x (strict) |
| Build Tool | Vite | 5.x |
| Styling | Tailwind CSS | 3.x |
| Server State | TanStack Query | 5.x |
| Data Grid | TanStack Table | 8.x |
| Charts | Recharts | 2.x |
| Layout | react-grid-layout | 1.x |
| SQL Editor | Monaco Editor | 4.x |
| Icons | Lucide React | 0.38x |
