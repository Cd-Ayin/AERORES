# AERORES / AeroPulse EDU

AERORES (AeroPulse EDU) is a browser-based **classroom indoor-air-quality digital-twin prototype**. It lets students and school staff explore how occupancy, outdoor particle pollution, air filtration, and fresh-air ventilation affect a simulated classroom.

> **Prototype notice:** Every reading and response is simulated. The project is not connected to physical sensors or certified AeroPulse hardware. It is an educational model, not a health diagnostic or a validated building-control system.

## Live applications

| Service | URL | Purpose |
| --- | --- | --- |
| Classroom | https://aerores-classroom.onrender.com | Interactive 3D classroom and simulation controls |
| Dashboard | https://aerores-dashboard.onrender.com | Thai-language air-quality dashboard and CO₂ trend graph |
| API health | https://aerores.onrender.com/api/health | Checks whether the shared simulation API is responding |

The classroom and dashboard connect to the same API and receive the same live simulated telemetry. Open them in separate tabs to compare the classroom controls with the dashboard readings.

## What the system demonstrates

- **CO₂ and occupancy:** The simulated number of students affects the room's CO₂ level.
- **Fresh-air ventilation:** Fresh-air delivery is the model's control for reducing CO₂. It supports AUTO, MANUAL, and SCHEDULE modes.
- **AeroPulse purifier:** The purifier switch models PM2.5 particle filtering. It does **not** remove CO₂.
- **Outdoor PM2.5:** Change the outdoor particle level and observe the simulated indoor PM2.5 response.
- **Classroom scenarios:** Try normal conditions, smog, break time, full occupancy, and a dirty-filter scenario.
- **Live telemetry:** The API broadcasts readings to both frontends over Socket.IO.

### CO₂ guidance used by the demo

| Simulated CO₂ | Dashboard label |
| --- | --- |
| Below 1,000 ppm | Normal |
| 1,000–1,499 ppm | Elevated |
| 1,500–1,999 ppm | Warning |
| 2,000 ppm and above | Alert |

These are demonstration ventilation prompts, not medical limits or a direct measure of learning ability.

## Applications

### Classroom
- Isometric 3D classroom with empty desks and chairs.
- Animated blue airflow particles that respond to simulated fan output.
- Draggable, hideable control panel.
- Controls for purifier state, student count, outdoor PM2.5, ventilation mode, and manual fresh-air level.
- Indoor PM2.5 and CO₂ readings with Thai explanations.

### Dashboard
- Thai-first interface.
- Simplified landing page focused on simulated classroom 301.
- Large CO₂ history graph with 1,000 ppm and 1,500 ppm reference lines.
- CO₂, PM2.5, temperature, and fresh-air summary.
- Contextual ventilation advice and connection status.
- Separate room overview tab. Room 301 uses live simulation data; rooms 302–306 are illustrative sample data, not separate live sensors.

### Simulation API
- Express HTTP API and Socket.IO telemetry server.
- Health endpoint: `/api/health`.
- Current state endpoint: `/api/state`.
- Control endpoint: `POST /api/control`.

## Run locally

Requirements: Node.js 20+ and npm 10+.

From the repository root:

```bash
npm install
npm run dev
```

This starts the API and both Vite apps. Open:
- Classroom: http://localhost:5173
- Dashboard: http://localhost:5174
- API health: http://localhost:3001/api/health

You can also run each process separately:

```bash
npm run dev:server
npm run dev:classroom
npm run dev:dashboard
```

For local development, the frontends default to `http://localhost:3001`. To point them at another API, set `VITE_API_URL` before building or starting Vite.

## Deployment

The production project uses three Render services:

| Service | Root directory | Build | Start / publish |
| --- | --- | --- | --- |
| API (`AERORES`) | `server` | `npm install` | `npm start` |
| Classroom (`AERORES-classroom`) | `classroom` | `npm install && npm run build` | Static publish: `dist` |
| Dashboard (`AERORES-dashboard`) | `dashboard` | `npm install && npm run build` | Static publish: `dist` |

The frontends use `VITE_API_URL` when set; otherwise production builds use `https://aerores.onrender.com`. The API allows the two production frontend origins and any additional origins listed in its `ALLOWED_ORIGINS` environment variable.

See [DEPLOYMENT.md](DEPLOYMENT.md) for service settings and verification steps.

## Project structure

```text
server/       Express + Socket.IO simulation API
classroom/    React + Vite 3D classroom
dashboard/   React + Vite monitoring dashboard
render.yaml  Render Blueprint configuration for the API service
```

## Current scope and limitations

- Simulated values only; no physical sensors or hardware are connected.
- The CO₂ model uses simplified, accelerated demo assumptions. It is not calibrated for a real building.
- PM2.5 filtering and fresh-air ventilation are separate model behaviours.
- The additional dashboard rooms are sample values.
- The 3D hardware is a concept visualization, not manufacturing CAD or validated CFD.
- Do not use the demo readings as a substitute for real indoor-air measurements or professional building/health advice.

## Recent updates

- Added independent fresh-air ventilation controls and AUTO / MANUAL / SCHEDULE behaviour.
- Separated CO₂ reduction through fresh-air exchange from PM2.5 particle filtering.
- Added occupancy-driven CO₂ simulation, fresh-air percentage and airflow telemetry, and demo CO₂ status bands.
- Updated classroom controls and explanations in Thai.
- Reworked the dashboard into a Thai-first, classroom-focused landing page with a clearer CO₂ graph and a separate sample-room overview.
- Fixed the production API URL used by both frontends and expanded API CORS allow-list entries for the Render classroom and dashboard domains.
- Updated this README and deployment guide to match the current Render deployment.
