# AeroPulse EDU — Simulation Prototype

## Live Demo

| App | Link |
| --- | --- |
| Classroom simulation | [aeroresclass.netlify.app](https://aeroresclass.netlify.app) |
| Facility dashboard | [aeroresdashboard.netlify.app](https://aeroresdashboard.netlify.app) |

Open both at the same time. They receive the same simulated telemetry stream from a shared server.

---

A browser-based digital-twin concept with two separate frontends and one shared simulation server.

## Applications

| App | Local URL | Description |
| --- | --- | --- |
| Classroom | `http://localhost:5173` | Full-screen isometric 3D classroom with empty desks, no student characters, visible blue airflow particles, and a compact draggable control panel. |
| Facility dashboard | `http://localhost:5174` | School facility monitoring interface. |
| Simulation API / Socket.IO | `http://localhost:3001` | Shared simulated telemetry and control endpoint. |

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Run locally

From the project root:

```bash
npm install
npm run dev
```

The root script starts the simulation server and both Vite applications. Open the classroom and dashboard URLs in separate browser tabs/windows. Both receive the same telemetry stream from the server.

You can also start each application separately:

```bash
npm run dev:server
npm run dev:classroom
npm run dev:dashboard
```

## Classroom controls

- Drag the control panel by its header to reposition it.
- Minimize or hide the control panel to expose more of the room.
- Use Room, Airflow, and Hardware view modes.
- Click the AeroPulse unit or use Inspect Internal Filters to toggle its cutaway.
- Change simulated occupancy, DCV mode, manual fan command, and outdoor PM2.5. The classroom scene intentionally contains no people; occupancy remains a simulation input that drives the CO₂ model. The compact panel focuses on CO₂, PM2.5, fan output, occupancy, airflow, and filter-life estimate.
- Trigger full-class, smog, break, and dirty-filter scenarios.
- Pan and zoom the isometric scene with the pointer/trackpad or mouse wheel.

## Online deployment

The project is deployed as three separate services:

| Service | Host | Base directory | Publish directory |
| --- | --- | --- | --- |
| Classroom | Netlify | `classroom` | `dist` |
| Facility dashboard | Netlify | `dashboard` | `dist` |
| Simulation server (Socket.IO) | Render | `server` | n/a |

Each Netlify site has its own `netlify.toml` inside its folder (`classroom/netlify.toml` and `dashboard/netlify.toml`).

Environment variables:

- **Netlify (both sites):** set `VITE_API_URL` to the Render service URL.
- **Render:** set `ALLOWED_ORIGINS` to both Netlify site origins, separated by commas:
  `https://aeroresclass.netlify.app,https://aeroresdashboard.netlify.app`

See [DEPLOYMENT.md](DEPLOYMENT.md) for the full step-by-step guide.

## Important prototype note

All readings, airflow, filter loading, and controller outputs are simulated. They are not connected to physical sensors or a certified AeroPulse device. The 3D classroom and hardware are conceptual visual models, not manufacturing CAD or validated CFD.

## Changelog

### Version 4: classroom scene refresh

- Rebuilt the classroom as a simpler, brighter isometric cutaway scene.
- Removed all student and teacher characters.
- Kept empty student desks and chairs, plus an empty teacher station.
- Simplified walls, board, windows, ceiling lights, and existing AC unit.
- Reworked blue airflow particles so they stream through the room and respond to simulated fan output.
- Occupancy remains a simulation input only; no people are rendered in the scene.

### Version 3: visual update

- Neutral light-gray canvas and cleaner white control surfaces.
- Compact control panel with essential readings and fewer secondary metrics.
- Removed the large forecast block from the classroom view to reduce clutter.
- Retained the separate facility dashboard and shared simulation server.
