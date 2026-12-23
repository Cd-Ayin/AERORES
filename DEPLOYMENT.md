# AERORES / AeroPulse EDU — deployment guide

The production deployment uses **three Render services**: one Node.js API and two static frontends. The classroom and dashboard share the same Socket.IO simulation server.

## Production URLs

- Classroom: https://aerores-classroom.onrender.com
- Dashboard: https://aerores-dashboard.onrender.com
- API health: https://aerores.onrender.com/api/health

The API health endpoint should return JSON with `ok: true`.

## Render service settings

Connect the GitHub repository `Cd-Ayin/AERORES` to Render. The live services use these settings:

| Service | Type | Root directory | Build command | Start / publish |
| --- | --- | --- | --- | --- |
| AERORES | Node web service | `server` | `npm install` | `npm start` |
| AERORES-classroom | Static site | `classroom` | `npm install && npm run build` | Publish `dist` |
| AERORES-dashboard | Static site | `dashboard` | `npm install && npm run build` | Publish `dist` |

Enable automatic deploys from the `main` branch for all three services.

## Environment variables

### API service

- `NODE_ENV=production`
- `ALLOWED_ORIGINS` may contain additional allowed frontend origins as a comma-separated list. The API code already allows:
  - `https://aerores-classroom.onrender.com`
  - `https://aerores-dashboard.onrender.com`

If the frontend domains change, update the API allow-list in `server/index.js` and redeploy the API.

### Classroom and dashboard static sites

- Optional: `VITE_API_URL=https://aerores.onrender.com`

The production API URL is the default when this variable is not set. For local development, the frontends default to `http://localhost:3001`.

## Local development

Requirements: Node.js 20+ and npm 10+.

From the repository root:

```bash
npm install
npm run dev
```

This starts the API and both frontends:
- Classroom: http://localhost:5173
- Dashboard: http://localhost:5174
- API health: http://localhost:3001/api/health

To start them separately:

```bash
npm run dev:server
npm run dev:classroom
npm run dev:dashboard
```

## Post-deploy checks

1. Open the API health URL and confirm `ok: true`.
2. Open the classroom and confirm the 3D room loads and the connection indicator changes to connected.
3. Open the dashboard and confirm live telemetry appears, including the CO₂ graph.
4. Change a classroom control and confirm the shared readings update on the dashboard.
5. If a frontend remains on its loading screen, hard-refresh it (`Ctrl + Shift + R`) and check the browser console and Render service logs.

## Important prototype limits

All readings, airflow, filter loading, and controller outputs are simulated. The API does not read physical sensors. The CO₂ model uses accelerated, simplified assumptions for demonstration and is not calibrated for a real classroom. Dashboard rooms 302–306 are sample values; only room 301 is connected to the shared simulation state.
