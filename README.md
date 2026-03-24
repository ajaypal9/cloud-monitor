# Cloud Monitor Dashboard

**SysCloud Practical Assessment — Senior Software Engineer**

A React 18 + mocked GraphQL dashboard for cloud service monitoring.

---

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:5173

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React 18 + Vite |
| UI Library | Material UI v5 |
| GraphQL | Apollo Client (mocked — no backend) |
| State | React local state + useReducer |
| Fonts | DM Sans + JetBrains Mono |

---

## Project Structure

```
src/
├── config/
│   └── dashboardConfig.js    ← Central config: tabs, columns, filters, actions, side panel
├── graphql/
│   ├── mockClient.js         ← Apollo Client with custom mock link (no backend needed)
│   ├── mockData.js           ← 15 realistic incidents + 6 services
│   └── queries.js            ← GQL query/mutation definitions
├── roles/
│   └── roleConfig.js         ← Centralized role-based access helpers
├── hooks/
│   ├── useAutoRefresh.js     ← Polling with proper interval cleanup
│   └── useNotesSave.js       ← Debounced auto-save with state machine
├── components/
│   ├── shared/
│   │   └── StatusChip.jsx    ← StatusChip, SeverityBadge, ServiceChip, RelativeTime
│   ├── ServiceCard/
│   │   └── ServiceCard.jsx   ← Health card + skeleton
│   ├── IncidentTable/
│   │   └── IncidentTable.jsx ← Config-driven table with column renderer factory
│   ├── FilterBar/
│   │   └── FilterBar.jsx     ← Config-driven filters with chip removal
│   └── SidePanel/
│       └── SidePanel.jsx     ← Incident detail drawer with auto-save notes
├── pages/
│   ├── ServicesPage.jsx
│   └── IncidentsPage.jsx
├── App.jsx                   ← Header, tabs, role switcher, snackbar
└── main.jsx                  ← Apollo + MUI ThemeProvider setup
```

---

## Key Architecture Decisions

### 1. Config-Driven Everything (`dashboardConfig.js`)
All UI structure is driven from a single config object. To add a new column type, filter, or action — edit only the config. No component changes needed.

```js
// Adding a new table column = one object in the array:
{ id: 'region', label: 'Region', field: 'region', type: 'chip', width: 120 }

// Adding a new action = one object in the array:
{ id: 'escalate', label: 'Escalate', roles: ['admin'], applicableStatuses: ['open'], ... }
```

### 2. Column Renderer Factory (`IncidentTable.jsx`)
A `columnRenderers` map connects config `type` strings to React renderers:
```js
const columnRenderers = {
  text: (value) => <span>...</span>,
  link: (value, row, onClick) => <Box onClick={onClick}>...</Box>,
  badge: (value) => <SeverityBadge value={value} />,
  // Add a new type here only
};
```

### 3. Notes Auto-Save State Machine (`useNotesSave.js`)
Uses `useReducer` with states: `idle → typing → saving → saved`

The critical edge case: if user types **while** a save is in progress, `pendingSave` flag is set. When the in-flight save resolves, it transitions back to `typing` instead of `saved` — preventing stale "Saved" state. A new debounce timer fires for the latest content.

### 4. Auto-Refresh with Stable Callback (`useAutoRefresh.js`)
Uses a `callbackRef` pattern so the interval never needs to be recreated when the callback reference changes. The interval only recreates when `enabled` or `intervalMs` changes. Cleanup on unmount and on tab switch is guaranteed by `useEffect` return.

### 5. Optimistic Updates (No Re-fetch on Action)
When Acknowledge/Resolve/Reopen is triggered:
1. Mock mutation fires (400ms delay simulated)
2. `localOverrides` state is updated immediately
3. Table rows + side panel reflect the new status instantly
4. No full dataset re-fetch — `localOverrides` are merged with server data on render

### 6. Centralized Role Logic (`roleConfig.js`)
No component hardcodes role checks. Everything goes through:
```js
canAccess(userRole, allowedRoles)          // generic check
getVisibleTabs(tabs, userRole)             // filters tab config
getAvailableActions(actions, userRole, status) // filters action config
```

### 7. Background Refresh — No Row Clearing
Apollo's `networkStatus === 4` (refetch) is detected to show a shimmer bar at the top of the table without clearing existing rows. The cache policy is set to `network-only` to always get fresh data while keeping the previous render stable.

---

## Features Implemented

- ✅ Services tab — health cards with status, uptime, last checked, open incidents
- ✅ Skeleton loading on initial fetch
- ✅ Incidents tab — config-driven table with sortable columns
- ✅ Config-driven filters — multi-select severity/status, single-select service
- ✅ Active filter chips with individual removal + Clear All
- ✅ Pagination resets on filter change
- ✅ Side panel — opens on title click, shows incident details
- ✅ Notes auto-save (2s debounce) with proper save state machine
- ✅ Optimistic action updates — no re-fetch on Acknowledge/Resolve/Reopen
- ✅ Snackbar feedback on actions
- ✅ Auto-refresh toggle (30s interval) with proper cleanup
- ✅ Manual refresh button
- ✅ Role-based tab and action visibility (Admin / Operator / Viewer)
- ✅ Background refresh indicator (shimmer bar, no row clearing)
- ✅ Error states with Retry button
- ✅ Empty filtered state
- ✅ Role switcher in header for demo purposes

---

## Deployment (Vercel)

```bash
npm run build
# Push to GitHub, then import repo in vercel.com
# Framework: Vite — auto-detected
```

Or with Vercel CLI:
```bash
npm i -g vercel
vercel --prod
```
