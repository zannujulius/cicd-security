# Mini Shop — a small app for learning DevSecOps / CI-CD

The app is deliberately minimal: the point is the **pipeline** (Docker, CI, security scans, deploy), not the shop.

|             | Stack                                                                 |
| ----------- | --------------------------------------------------------------------- |
| `backend/`  | Node 22, Express 5, PostgreSQL (`pg`), JWT in an httpOnly cookie      |
| `frontend/` | Vite, React, Redux Toolkit + RTK Query, React Router, Tailwind CSS v4 |

Features (all mock data): register / log in / log out, list & add products, cart, checkout, mock payment (just marks the order paid), order history.

## Layout

```
backend/src
  app.js, server.js        Express app / process entry (graceful SIGTERM shutdown)
  config/env.js            all configuration comes from env vars
  db/                      pool, migrations/*.sql, migrate.js, seed.js
  middleware/              auth (JWT cookie), error handling
  modules/<name>/          <name>.routes.js  <name>.controller.js  <name>.model.js  <name>.validation.js
    auth  products  cart  checkout  payments
backend/tests              integration tests (real Postgres, node:test)

frontend/src
  app/                     store + base RTK Query api
  components/              shared UI (Navbar, Button, ProtectedRoute, ...)
  features/<name>/         <name>Api.js (RTK Query), slice, components/, pages/
    auth  products  cart  checkout  payments
```

## Run locally

Needs Node 22+ and a running Postgres.

```bash
createdb shopdb

cd backend
cp .env.example .env          # edit DATABASE_URL / JWT_SECRET if needed
npm ci
npm run migrate && npm run seed
npm run dev                   # http://localhost:4000

cd ../frontend
npm ci
npm run dev                   # http://localhost:5173  (proxies /api -> :4000)
```

Demo login: `demo@example.com` / `password123`.

## Pipeline-relevant commands

| Stage   | Backend (`backend/`)                   | Frontend (`frontend/`)                   |
| ------- | -------------------------------------- | ---------------------------------------- |
| install | `npm ci`                               | `npm ci`                                 |
| lint    | `npm run lint` (ESLint)                | `npm run lint` (oxlint)                  |
| test    | `npm test` (needs Postgres, see below) | `npm test` (Vitest)                      |
| coverage gate | `npm run test:coverage` (fails below 80% lines/branches/functions) | — |
| build   | none (plain JS)                        | `npm run build` → `dist/` (static files) |
| run     | `npm run migrate && npm start`         | serve `dist/` with any static server     |
| audit   | `npm audit`                            | `npm audit`                              |

### Backend tests need a Postgres database

`npm test` loads `backend/.env.test` (`shopdb_test`) and **truncates every table**, so never point it at real data. In CI, set `DATABASE_URL` as an environment variable (it takes precedence over `.env.test`) — e.g. to a `postgres` service container — and `NODE_ENV=test`.

## CI pipeline

`.github/workflows/ci.yml` (GitHub Actions) runs on every push to `main` and every pull request. Stages run in order; a failure stops the later ones:

1. **Lint** — `npm run lint` for backend (ESLint) and frontend (oxlint, warnings fail the build).
2. **Test coverage ≥ 80%** — `npm run test:coverage` for the backend against a throwaway Postgres service container.

## Docker

Both images are multi-stage, Alpine-based, run as a non-root user, and are ordered for layer caching (base image and permissions at the top, dependencies next, source code last).

```bash
docker compose up --build     # db + one-shot migrate/seed + backend + frontend
open http://localhost:8080    # demo@example.com / password123
docker compose down -v        # stop and delete the database volume
```

| Image                 | Base                                                             | Runs as           | Port | Notes                                                                           |
| --------------------- | ---------------------------------------------------------------- | ----------------- | ---- | ------------------------------------------------------------------------------- |
| `backend/Dockerfile`  | `node:22-alpine`                                                 | `node` (uid 1000) | 4000 | prod deps only; run `node src/db/migrate.js` as a separate job first            |
| `frontend/Dockerfile` | build: `node:22-alpine`, run: `nginx-unprivileged:stable-alpine` | `nginx`           | 8080 | `BACKEND_URL` env (default `http://backend:4000`) is where nginx proxies `/api` |

`docker-compose.yml` is only a local test bench; its passwords/secrets are throwaway values.

## Configuration (backend env vars)

| Var              | Default                            | Notes                                                                                                                 |
| ---------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `PORT`           | `4000`                             |                                                                                                                       |
| `DATABASE_URL`   | `postgres://localhost:5432/shopdb` |                                                                                                                       |
| `JWT_SECRET`     | dev-only value                     | **required** when `NODE_ENV=production` (the API server refuses to start without it; the migrate job doesn't need it) |
| `JWT_EXPIRES_IN` | `1h`                               |                                                                                                                       |
| `COOKIE_SECURE`  | `false`                            | set `true` when served over HTTPS                                                                                     |
| `NODE_ENV`       | `development`                      |                                                                                                                       |

## Things worth knowing when you containerise / deploy

- **Same-origin API.** The frontend calls `/api/...` with no host. Dev uses Vite's proxy (`VITE_API_PROXY` overrides the target). In production the frontend image's nginx serves `dist/` and forwards `/api` to the backend — so there is no CORS config at all.
- **Migrations are separate from startup.** Run `npm run migrate` as its own step (init container / pipeline job / entrypoint) before starting the API. `npm run seed` is optional demo data.
- **Health check:** `GET /api/health` returns 200 only if the DB is reachable (use for container `HEALTHCHECK` / k8s probes).
- **Graceful shutdown** on SIGTERM/SIGINT is handled, so `node src/server.js` should run directly as PID 1 (not via `npm start`) if you want signals delivered.
- Backend deps are pure JS (`bcryptjs`, `pg`), so slim/alpine images build without native toolchains.
- Security bits already in the app, useful as scan/review targets: helmet headers, httpOnly + SameSite cookie, bcrypt hashing, zod input validation, rate-limited login/register, parameterised SQL, generic login errors.
