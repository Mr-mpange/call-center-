# Mpange AI Call Center

Mpange is a multi-tenant contact-center workspace for handling customer calls and operating a support team. The product combines a React dashboard with a Node.js backend API and Africa's Talking voice integration.

![Illustrated Mpange operational dashboard](docs/dashboard-overview.svg)

*Dashboard layout illustration. Values and names are illustrative; live dashboard data comes from the selected workspace.*

## Product at a glance

| Workspace area | What teams can do |
| --- | --- |
| Operations | Review call activity, outcomes, queue performance, agent availability, voicemail, and recent calls |
| Call handling | Monitor live calls, place outbound calls, manage callbacks, and inspect call history and artifacts |
| Customer support | Manage contacts, tickets, feedback, campaigns, and team queues |
| Routing | Configure and simulate IVR flows and manage business call routing |
| Administration | Manage workspace users, integrations, phone numbers, billing, audit history, and platform tenants |

The dashboard supports agent, supervisor, tenant administrator, and platform administrator workflows. Records are tenant-scoped and stored in SQLite. New workspaces can start with empty operational data and populate it through dashboard workflows and provider events.

```mermaid
flowchart LR
  Caller[Customer / Caller] --> Provider[Africa's Talking]
  Provider --> API[Mpange Node.js API]
  API --> Store[(Tenant-scoped SQLite)]
  API --> Webhooks[Voice callbacks]
  API --> UI[React contact-center dashboard]
  UI --> Team[Agents · Supervisors · Admins]
```

## Repository layout

| Path | Responsibility |
| --- | --- |
| `frontend/` | TanStack Start and React dashboard |
| `src/` (backend) | Express API, provider integrations, routing, and persistence |
| `docs/` | Product and integration documentation |
| `openapi.yaml` | OpenAPI 3.0 API specification |
| `test/` | Node.js backend test suites |

## Quick start

### Requirements

- Node.js 18 or newer
- npm
- Africa's Talking account and credentials for provider-backed workflows
- A public HTTPS callback URL (for example, ngrok) when testing provider webhooks locally

### Configure the backend

Create `.env` from `.env.example` and set the values needed for your workflows. At minimum, configure `AT_USERNAME` and `AT_API_KEY` for Africa's Talking requests. The sandbox username is usually `sandbox`. Set a strong `AUTH_SECRET` and review the dashboard security settings before exposing the service.

Install and start the API from the repository root:

```bash
npm install
npm run dev
```

The API listens on port `3000` by default. Check `http://localhost:3000/health` for service health and `http://localhost:3000/api` for the mounted route index.

### Start the dashboard

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Use the local URL printed by Vite. Configure the frontend's API base URL as needed for your local setup; see `frontend/README.md` for frontend-specific notes.

## API and integration guides

- [OpenAPI specification](./openapi.yaml) — import into Swagger UI, Swagger Editor, or Postman.
- [NileAGI Phase 1 integration](./docs/NILEAGI.md) — capability matrix, configuration, protected status and usage endpoints, and live-test gate.
- [Dashboard frontend](./frontend/README.md) — frontend setup and workspace overview.

The `src/` directory is the backend. It contains the Express server, API routes, provider integrations, and persistence code; this repository does not use a separate `backend/` directory. Dashboard endpoints are tenant-scoped and require the configured authentication policy.

## Frontend dashboard API

The `frontend/` application is a call-center console with operator, organization-admin, and platform-admin screens. The backend exposes a tenant-scoped API for those screens under `/api`:

- `GET /api/overview` and `GET /api/analytics` for dashboard metrics.
- `GET/POST/PATCH/PUT/DELETE /api/contacts`, `/agents`, `/queues`, `/campaigns`, `/callbacks`, `/voicemails`, `/tickets`, `/feedback`, `/integrations`, `/users`, `/phone-numbers`, `/invoices`, and `/audit-log`.
- `GET /api/calls`, `GET /api/calls/live`, `GET /api/calls/:callId`, `POST /api/calls/outbound`, and `POST /api/calls/:callId/actions` for call control.
- `GET/POST/PUT/DELETE /api/ivr/flows` plus `/publish` and `/simulate` for the frontend flow builder. Existing provider-facing `/voice/ivr/*` routes remain available separately.
- `GET/POST/PATCH/PUT/DELETE /api/platform/:collection` for platform console collections, with `GET /api/platform/dashboard` for metrics.
- `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`, and `POST /api/auth/logout` for the local auth adapter.
- `GET /api/tenants` and `POST /api/tenants/:tenantId/switch` for server-authorized Platform Admin tenant switching. The workspace selector reloads the dashboard with the selected tenant scope; ordinary tenant users cannot switch tenants.
- `GET /api/calls/:callId/recording-url`, transcription and summary job routes, transcript correction, and reviewed follow-up task creation for call artifacts.

List endpoints accept `limit`, `page`/`offset`, `q`, and common exact filters such as `status`, `queue`, `team`, and `direction`. Responses include both `data` and a resource-named property to make the API easy to consume from the existing frontend.

Dashboard records are empty until created through an API workflow and are persisted transactionally in SQLite at `DASHBOARD_DB_FILE` (default `data/dashboard.sqlite`). The application does not read legacy JSON data. Every authenticated token carries a tenant identifier; API reads and writes execute inside that tenant's database state. Set `DASHBOARD_DB_FILE` to a persistent volume, use a strong `AUTH_SECRET`, configure `CORS_ORIGINS`, and keep `API_AUTH_REQUIRED=true` outside isolated local development.

To enable tenant switching for an existing account, set `PLATFORM_ADMIN_EMAILS` in the server `.env` to that account's email, separated by commas, then restart the backend and sign in again. This allowlist is server-side; the frontend cannot grant itself Platform Admin access.

## Voice callbacks

For local voice callback testing, expose the API with ngrok:
```bash
ngrok http 3000
```
Copy the https URL, e.g. `https://abc123.ngrok.io`

In the Africa's Talking Voice settings, configure the events URL as `https://<ngrok>/voice/events` and the inbound callback URL as `https://<ngrok>/voice/actions` (alias: `/voice/inbound`).

## Endpoints

### Route index
- GET `/api` lists all currently mounted solutions and their routes.

### Voice
- POST `/voice/call` (alias: `/voice/outbound`)
  - Body: `{ "callFrom": "+254711000000", "callTo": "+254700000000" }`
  - Initiates an outbound call via the Africa's Talking Voice REST API. Tenant dashboard calls use the organization’s configured voice number automatically; a caller ID may only be supplied when it belongs to that organization. Direct `/voice/call` requests must provide `callFrom`. Optional `clientRequestId` can be supplied for tracking. Requires Voice-enabled numbers and a valid API key.
- POST `/voice/inbound` (alias: `/voice/actions`): Voice callback for inbound calls and call instructions. Returns XML for the IVR menu.
- POST `/voice/events`: call status callback.
- GET `/voice/logs`: protected dashboard API listing persisted AT voice event records. Supports `limit` (1–100), `offset`, and exact filters `sessionId`, `direction`, `status`, `callerNumber`, and `destinationNumber`.
- GET `/voice/logs/:sessionId`: protected event history for one call session.
- GET `/voice/businesses?tenantId=...` and POST `/voice/businesses`: tenant-scoped business management.
- GET/PUT/DELETE `/voice/businesses/:businessId?tenantId=...`: retrieve, update, or remove a business in that tenant.
- POST `/voice/businesses/:businessId/agents?tenantId=...`: add an agent.
- PUT/DELETE `/voice/businesses/:businessId/agents/:agentId?tenantId=...`: update or remove an agent.

Configure Africa's Talking's voice callback to `/voice/actions` and its events URL to `/voice/events`. Inbound customer events are matched by the called business number and stored in that tenant's `liveCalls` while active, then upserted once into `history` when the provider reports a terminal state. WebRTC client legs are excluded from customer history. If the event callback is not configured or the number is not assigned to a business route, provider events cannot be attached to a tenant's call history.

Set `VOICE_DASHBOARD_API_KEY` in `.env`; dashboard requests must send `Authorization: Bearer <VOICE_DASHBOARD_API_KEY>`. `/voice/events` appends each event to `data/voice-events.jsonl` by default; set `VOICE_LOG_FILE` to change the path. Business routes, inbound numbers, and agent destinations are persisted in the existing SQLite database (`DASHBOARD_DB_FILE`/`DASHBOARD_STORE_FILE`) and scoped by tenant. Existing `data/voice-businesses.json` records are imported once on first access and kept as a migration backup; it is no longer the active store. Keep the key private and serve the dashboard over HTTPS. Back up the SQLite database and configure Africa's Talking's inbound callback URL to this service's `/voice/actions` endpoint.

##### Business onboarding example
Create a business with an inbound Africa's Talking number. You can create it without agents, then add agents using the dedicated route:

```json
{
  "id": "mpange",
  "tenantId": "your-existing-tenant-id",
  "name": "Mpange Support",
  "numbers": ["+255699920003"],
  "routing": "parallel"
}
```

Send that JSON to `POST /voice/businesses` with the dashboard bearer key. Then add agents one at a time with `POST /voice/businesses/mpange/agents?tenantId=your-existing-tenant-id` and a body like `{"name":"Agent One","number":"+255700000001"}`. Numbers must be E.164 format. Each tenant/business setup is stored in SQLite; incoming calls are matched to the business by its configured inbound number.

##### Dashboard IVR flow routes
The control center can manage one simple keypad menu per configured business. All routes below require the same bearer key:

- `GET /voice/ivr/flows`: list saved flows.
- `GET /voice/ivr/flows/:businessId`: fetch a business flow.
- `POST /voice/ivr/flows`: create or replace a flow; include `businessId` in the body.
- `PUT /voice/ivr/flows/:businessId`: replace a flow.
- `DELETE /voice/ivr/flows/:businessId`: remove the flow. The business then uses direct-to-agent routing again.

Example create/update JSON:

```json
{
  "businessId": "Mpnge",
  "greeting": "Welcome to Mpanges Support.",
  "menuPrompt": "Press 1 to speak to an agent. Press 2 for our opening hours. Press 0 to end the call.",
  "timeoutSeconds": 15,
  "options": [
    { "digit": "1", "label": "Speak to an agent", "action": "dialAgents" },
    { "digit": "2", "label": "Opening hours", "action": "say", "text": "We are open Monday to Friday, from 8 AM to 5 PM." },
    { "digit": "0", "label": "End call", "action": "hangup", "text": "Thank you for calling." }
  ]
}
```

`action` can be `dialAgents` (rings the business's configured agents using its routing mode), `say` (plays `text` and ends that menu interaction), or `hangup` (plays optional `text` and hangs up). Digits must be unique single digits; timeout must be 3–60 seconds. Flows are saved in `data/voice-ivr-flows.json` by default, configurable with `VOICE_IVR_FILE`. To create a flow from a dashboard backend, send `POST /voice/ivr/flows` with the bearer header and the JSON above.

Example dashboard request:

```bash
curl "https://your-domain/voice/logs?limit=25&offset=0" \\
  -H "Authorization: Bearer YOUR_VOICE_DASHBOARD_API_KEY"
```

#### Business call routing
Set `AT_VOICE_BUSINESSES` in `.env` to a JSON array. The example in `.env.example` shows two businesses; replace all example numbers with real numbers before using it. Keep the value on one line in `.env`, or use dotenv's quoted multiline value format as shown in the example.

```env
AT_VOICE_BUSINESSES='[{"id":"acme","name":"Acme Support","numbers":["+254711000001","+254711000002"],"agents":[{"name":"Amina","number":"+254700000001"},{"name":"Juma","number":"+254700000002"}],"routing":"sequential"}]'
```

- `id`: your unique business identifier for configuration and logs. It is not used to pick the route; the called phone number does that.
- `name`: readable business label used in configuration and routing logs.
- `numbers`: one or more inbound Africa's Talking voice numbers assigned to this business. When a call comes in, the callback's `to` (or `destinationNumber`) is matched against this list. All numbers belonging to one business can point to the same callback URL.
- `agents`: the human operators who answer calls, represented by their phone numbers. You can use simple strings (`"+254700000001"`) or objects with a display `name` and dialed `number`. The name is for your own readability; the current router only dials the number. An agent is **not an AI**. If you later want an AI voice agent, it needs a separate voice/AI integration or SIP endpoint and the call must be routed to that endpoint.
- `routing`: `sequential` tries destinations in listed order; `parallel` rings the configured destinations at the same time and connects the first to answer. If omitted, the code uses parallel dialing.
- The callback plays a brief welcome to the caller, then sends a `<Dial>` instruction with `callerId` set to the Africa's Talking number they called, so agents can identify the business line. Only AT's events/dashboard or the receiving phone can confirm that the carrier placed and connected the agent leg.
- The same callback URL can receive outbound call callbacks. The app identifies `direction: "Outbound"` and avoids running inbound business routing again, preventing it from dialing the agent recursively.
- Use international E.164 format (including `+` and country code). Each destination must be reachable for voice calls, and the AT account must be enabled and funded for the relevant routes. Agent numbers do not need to be AT numbers when routing to ordinary mobile/landline phones; AT SIP agents must be provisioned as SIP endpoints.
- Every inbound number must already be active for Voice in your Africa's Talking account. In the dashboard, set each number's callback URL to `/voice/actions` on your public HTTPS server. The app reads the called number and chooses its configured business. A number not listed in the configuration receives a truthful unavailable response.
- Parallel dialing is not an availability-aware queue: it rings every listed human agent for each call. Sequential dialing tries numbers in order. This initial environment-configured router does not track agent availability, handle business hours, keep callers in a queue, or provide a business/agent admin screen.

## Testing with curl (Windows PowerShell)

Place an outbound voice call locally:

```powershell
curl -Method POST -Uri http://localhost:3000/voice/call -Headers @{"Content-Type"="application/json"} -Body '{"callFrom":"+254711000000","callTo":"+254700000000"}'
```

## Notes
- Configure `AT_USERNAME` and `AT_API_KEY` for Africa's Talking voice requests.
- Use a public HTTPS callback URL when testing provider events locally.

## NileAGI Phase 1 backend integration

The NileAGI adapter is disabled by default and does not change telephony routing or the frontend. See [`docs/NILEAGI.md`](docs/NILEAGI.md) for the verified capability matrix, configuration, protected status/usage endpoints, and live-test gate.
