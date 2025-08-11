# Khaleek Qawi — Stay Strong

Full-stack starter app that generates personalized diet and workout plans.
This repository is "GitHub-ready" — contains frontend (React + Vite + Tailwind), backend (Node + Express),
simple JSON DB for demo, CI workflow, and instructions to deploy.

## Repo structure
- `backend/` — Express API (port 4000)
- `frontend/` — React + Vite + Tailwind (dev server via Vite)
- `.github/workflows/ci.yml` — simple workflow: install & build both frontend and backend
- `LICENSE`, `CONTRIBUTING.md`, `.env.example`

## Quick start (local)
1. Clone repo:
   ```bash
   git clone <your-repo-url>
   cd khaleek-qawi
   ```
2. Run backend:
   ```bash
   cd backend
   npm install
   npm start
   ```
3. Run frontend:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
4. Open the Vite URL (usually http://localhost:5173)

## Deploy idea
- Deploy backend to Heroku / Render / Railway
- Deploy frontend to Netlify / Vercel / GitHub Pages (built static assets)

## Notes
This is a demo starter. Before production: secure APIs, add authentication, use real DB, validate inputs, consult nutrition professionals for medical claims.
