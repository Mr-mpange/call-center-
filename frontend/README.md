# Mpange Call Center — Dashboard

The frontend is the agent and administration workspace for Mpange Call Center. It is built with React and TanStack Start and connects to the Node.js API in the repository root.

## Workspace overview

The dashboard provides role-aware navigation for day-to-day call handling and workspace administration.

| Area | Included workflows |
| --- | --- |
| Overview and analytics | Call volume, outcomes, queue and agent performance, and recent activity |
| Calls | Live call monitoring, outbound dialer, call history, recordings, transcripts, and summaries |
| Customer operations | Contacts, callbacks, voicemail, tickets, feedback, and campaigns |
| Team and routing | Agents, queues, IVR flow builder, and call routing settings |
| Administration | Users, integrations, phone numbers, billing, audit log, and platform controls |

The landing route shows the public product page when signed out and the operational overview after sign-in. Dashboard records are loaded from the backend API and scoped to the authenticated tenant.

## Run locally

### Requirements

- Node.js 18 or newer
- npm
- The repository backend running locally for authenticated dashboard data

From the repository root, start the backend with `npm install` and `npm run dev`. In another terminal, start the frontend:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. If the backend is hosted at a different origin, configure the API base URL using the frontend environment settings before starting Vite. The backend setup, auth configuration, and API details are in the [root README](../README.md).

## Useful scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend bundle |
| `npm run preview` | Preview a production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run the frontend unit tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |

## Project structure

- `src/routes/` — route definitions and role-specific pages
- `src/components/` — dashboard shell, reusable UI, charts, phone controls, and IVR builder
- `src/lib/` — API access, domain types, navigation, permissions, and formatting
- `public/` — static assets and product imagery

## Related documentation

- [Repository setup and backend API](../README.md)
- [OpenAPI specification](../openapi.yaml)
- [NileAGI integration guide](../docs/NILEAGI.md)
