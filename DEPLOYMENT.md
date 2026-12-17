# AeroPulse EDU — deploy online

This package deploys the two frontends together on Netlify and the shared Socket.IO simulation server on Render. Netlify hosts static websites; the Node server must run on a separate service because Netlify Functions do not provide a persistent Socket.IO server.

## 1. Deploy the simulation server to Render

1. Push this project to a GitHub repository.
2. In Render, choose **New → Blueprint** and select the repository. Render reads `render.yaml`.
3. Set `ALLOWED_ORIGINS` to your Netlify site origin, for example `https://your-site.netlify.app` (no trailing slash). During initial setup you may use `*` for a public demo, then restrict it after deployment.
4. Deploy and copy the service URL, e.g. `https://aeropulse-simulation-api.onrender.com`.
5. Check `https://YOUR-RENDER-SERVICE.onrender.com/api/health`. It should return JSON with `ok: true`.

## 2. Deploy both websites to Netlify

1. In Netlify, choose **Add new site → Import an existing project** and connect the same GitHub repository.
2. Keep the base directory blank (repository root). `netlify.toml` supplies the build command and publish directory.
3. Add this environment variable in Site configuration → Environment variables:
   - `VITE_API_URL` = your Render service URL, e.g. `https://aeropulse-simulation-api.onrender.com`
4. Trigger a deploy.

## 3. Website addresses

- Classroom: `https://YOUR-SITE.netlify.app/`
- Facility dashboard: `https://YOUR-SITE.netlify.app/dashboard/`
- API health: `https://YOUR-RENDER-SERVICE.onrender.com/api/health`

Both pages connect to the same simulation server and share the same live telemetry. Open them in separate tabs to demonstrate synchronization.

## 4. Local development

At the project root run `npm install` then `npm run dev`. Local Vite development continues to use `http://localhost:3001` automatically when `VITE_API_URL` is not set.

## Notes

- The readings and controller are simulated. This is a demo, not a connection to physical AeroPulse hardware.
- The Render service needs to remain running for live updates. A free hosting tier may sleep when idle, so the first connection after inactivity can take a little time.
- If you change the Netlify domain, update Render's `ALLOWED_ORIGINS` to match it.
