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
3. **Static analysis (SonarQube / SonarCloud)** — SAST on the source: bugs, code smells, security hotspots, hardcoded secrets, duplication, plus the stage-2 coverage report. The step fails if the project's **Quality Gate** fails (`sonar.qualitygate.wait=true`). Settings live in `sonar-project.properties`.
4. **Docker Scout CVE scan** — builds the backend and frontend images and fails if either contains **any high or critical CVE** (`only-severities: critical,high`, `exit-code: true`).

Order matters: cheap checks on the code first (lint → tests → static analysis), the expensive image build and scan last. Sonar runs *after* the tests because it ingests their coverage report, and *before* the image build so we never build or scan an image of code that already fails analysis. The two scanners are complementary: Sonar analyses **your code** (SAST); Docker Scout analyses **the image's packages** (known CVEs).

### One-time setup for stage 3 (SonarCloud)
1. Sign in at sonarcloud.io with GitHub, import this repo, and **turn off "Automatic Analysis"** for the project (it conflicts with CI-driven analysis).
2. Put the project key and organization shown there into `sonar-project.properties` (`sonar.projectKey`, `sonar.organization`).
3. Create a token (My Account → Security) and add it as the GitHub repo secret `SONAR_TOKEN` (Settings → Secrets and variables → Actions).

For **self-hosted SonarQube** instead: remove `sonar.organization` and add a repo *variable* `SONAR_HOST_URL` (the server must be reachable from GitHub's runners).

### One-time setup for stage 4
Docker Scout needs a Docker Hub login. Create a Docker Hub access token (Account settings → Personal access tokens) and add two repository secrets: `DOCKERHUB_USER` (your Docker Hub **username**, not the token's name or your email) and `DOCKERHUB_TOKEN`. Secrets are not available to pull requests from forks, so stages 3 and 4 only work on branches of this repo.

### Run the same scan locally
```bash
docker compose build
docker scout cves local://devsecops-backend:latest  --only-severity critical,high --exit-code
docker scout cves local://devsecops-frontend:latest --only-severity critical,high --exit-code
```
Exit code `0` = clean, `2` = high/critical findings (this is what fails the CI stage).

## Docker

Both images are multi-stage, built on **Chainguard** images, run as a non-root user, and are ordered for layer caching (base image first, dependencies next, source code last).

```bash
docker compose up --build     # db + one-shot migrate + seed + backend + frontend
open http://localhost:8080    # demo@example.com / password123
docker compose down -v        # stop and delete the database volume
```

| Image | Base images | Runs as | Port | Notes |
| ----- | ----------- | ------- | ---- | ----- |
| `backend/Dockerfile` | `cgr.dev/chainguard/node:latest` | `node` (uid 65532) | 4000 | prod deps only; `ENTRYPOINT` is already `node`, so `CMD` is just `src/server.js`. Run `src/db/migrate.js` as a separate job first |
| `frontend/Dockerfile` | build: `cgr.dev/chainguard/node:latest`, run: `cgr.dev/chainguard/nginx:latest` | uid 65532 | 8080 | nginx serves `dist/` and proxies `/api` to the backend (`BACKEND_URL` **build arg**, default `http://backend:4000`) |

`docker-compose.yml` is only a local test bench; its passwords/secrets are throwaway values.

### Why Chainguard base images (the "less is more" principle)

A vulnerability scanner reports CVEs in *every package that is present in the image*, whether or not your application ever uses it. So the most effective way to lower the CVE count is not to patch faster — it is to **ship less**. Each step below removes software the application never needed:

1. **Default images (`node`, `nginx`)** — Debian-based. A full OS userland: package manager, shell, compilers' libraries, curl, and hundreds of other packages the app never touches. Large attack surface.
2. **Alpine images (`node:22-alpine`, `nginx-unprivileged:alpine`)** — a deliberately small distro (musl libc + busybox). Far fewer packages than Debian, so far fewer things to be vulnerable. Our first step.
3. **Chainguard images (`cgr.dev/chainguard/*`)** — built from source specifically to be minimal and are rebuilt continuously with patches. They strip out what a *running* application doesn't need: the package manager (`apk`), and extra tooling like `curl`/`wget`/`yarn`, and run as non-root by default. The nginx image goes furthest: **no shell and no package manager at all**, just nginx and the libraries it links — so an attacker who gets code execution has almost nothing to work with, and there is almost nothing for a scanner to flag.

What we measured on this project:

| | Alpine (before) | Chainguard (after) |
| --- | --- | --- |
| frontend image size | 92 MB | **26 MB** |
| backend image size | 251 MB | 266 MB (Chainguard's Node 26 is larger than Alpine's Node 22; size is not the point — package count is) |
| high+critical CVEs, backend | 37 (1 critical, 36 high), all inside npm's own bundled packages | *run the scan below and record it here* |
| high+critical CVEs, frontend | 63 (14 critical, 49 high), Alpine OS packages (curl, openssl, nginx, musl, ...) | *run the scan below and record it here* |

```bash
docker scout cves local://devsecops-backend:latest  --only-severity critical,high
docker scout cves local://devsecops-frontend:latest --only-severity critical,high
```

### Trade-offs we accepted
- **Harder to debug.** The nginx image has no shell, so you can't `docker exec -it ... sh` into it (use `docker debug` or a debug sidecar).
- **nginx has no `HEALTHCHECK`** (no wget/curl inside). Use the orchestrator's HTTP probe on `GET /` :8080. The backend still has one (a `node -e fetch(...)` one-liner).
- **`BACKEND_URL` is baked in at build time.** The Alpine nginx image rendered it from an env var at start-up; Chainguard's has no shell or `envsubst`. Rebuild with `--build-arg BACKEND_URL=...` to point somewhere else.
- **`:latest` is a moving target.** Chainguard's free tier only publishes `latest`, which is currently **Node 26** — while CI tests run on Node 22. Pin by digest (`image@sha256:...`) for reproducible builds, and consider running CI tests on the same Node major as the image.
- **Chainguard Node still includes `sh` and `npm`** (unlike the nginx image). If a scan flags npm's bundled packages again, the fix is to remove npm from the runtime stage — the app starts with plain `node`.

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

- **Same-origin API.** The frontend calls `/api/...` with no host. Dev uses Vite's proxy (`VITE_API_PROXY` overrides the target). In production the frontend image's nginx serves `dist/` and forwards `/api` to the backend (address set by the `BACKEND_URL` build arg) — so there is no CORS config at all.
- **Migrations are separate from startup.** Run `npm run migrate` as its own step (init container / pipeline job / entrypoint) before starting the API. `npm run seed` is optional demo data.
- **Health check:** `GET /api/health` returns 200 only if the DB is reachable (the backend image's `HEALTHCHECK` and k8s probes use it).
- **Graceful shutdown** on SIGTERM/SIGINT is handled, so `node src/server.js` should run directly as PID 1 (not via `npm start`) if you want signals delivered.
- Backend deps are pure JS (`bcryptjs`, `pg`), so minimal images build without native toolchains.
- Security bits already in the app, useful as scan/review targets: helmet headers, httpOnly + SameSite cookie, bcrypt hashing, zod input validation, rate-limited login/register, parameterised SQL, generic login errors.
