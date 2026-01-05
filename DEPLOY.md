# Deployment guide — NEWSHUB

This repository contains two parts:
- `client/` — React (Create React App)
- `server/` — Express API + email scheduler

This document explains how to deploy the frontend (Vercel) and backend (Render recommended).

1) Production checklist (before deploying)
- Ensure you have a running MongoDB (Atlas) and the connection string: `MONGODB_URI`
- Create a strong `JWT_SECRET` (keep secret)
- Create/verify a Brevo (Sendinblue) API key and sender email (set `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`).
- Set `FRONTEND_URL` to the final Vercel URL (after frontend deploy)

2) Files added/ignored
- `.gitignore` added — `node_modules`, `.env`, build artifacts are excluded.
- Do NOT commit any `.env` with secrets. Put all secrets as environment variables on the host.

3) Deploy frontend to Vercel

- Create a Vercel account and import this GitHub repository.
- Set the Vercel project root directory to `client`.
- Environment variables (in Vercel project settings):
  - `REACT_APP_API_URL` = `https://<your-backend>/api` (update after backend deploy)
- Build & output: Vercel detects Create React App; build command `npm run build`, output `build`.

4) Deploy backend to Render (recommended)

- Create a Render account, New → Web Service → import this repo.
- Set the Root Directory to `server`.
- Environment: Node. Start Command: `npm run start` (or `node index.js`).
- Add environment variables on Render (Environment tab):
  - `MONGODB_URI` (Atlas connection string)
  - `JWT_SECRET`
  - `BREVO_API_KEY`
  - `BREVO_SENDER_EMAIL`
  - `BREVO_SENDER_NAME` (e.g. "Shashwath")
  - `NEWS_API_KEY` (optional)
  - `FRONTEND_URL` = `https://<your-vercel-url>`
- Deploy. Render will provide a public URL `https://your-backend.onrender.com`.

Notes about scheduler
- The email scheduler runs inside the backend process (node-cron). Using Render Web Service keeps the process running so the scheduler works.

5) Finalize
- Set `REACT_APP_API_URL` in Vercel to `https://<your-backend>/api` and redeploy the frontend.
- Test manual digest from the Dashboard and review Brevo logs for message delivery.

6) Troubleshooting
- If emails are accepted by Brevo but not received, check Brevo Activity/Reports for status and ensure sender email/domain is verified and SPF/DKIM are configured.
