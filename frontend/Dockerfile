# syntax=docker/dockerfile:1

# Layers are ordered from "changes almost never" (top) to "changes every commit"
# (bottom) so Docker can reuse cached layers.

# ---------- base: Chainguard Node + non-root user (rarely changes) ----------
FROM cgr.dev/chainguard/node:latest AS base
WORKDIR /app
USER node

# ---------- deps: all dependencies (changes when package*.json changes) ----------
FROM base AS deps
COPY --chown=node:node package.json package-lock.json ./
RUN --mount=type=cache,target=/home/node/.npm,uid=65532,gid=65532 \
    npm ci

# ---------- build: compile the static site (changes with the source) ----------
FROM deps AS build
# config files change less often than src/, so they come first
COPY --chown=node:node index.html vite.config.js ./
COPY --chown=node:node public ./public
COPY --chown=node:node src ./src
RUN npm run build

# ---------- nginx-conf: render the nginx config ----------
# The Chainguard nginx image has no shell and no envsubst entrypoint, so the
# backend address is filled in here at BUILD time:
#   docker build --build-arg BACKEND_URL=http://my-backend:4000 ...
FROM base AS nginx-conf
ARG BACKEND_URL=http://backend:4000
COPY --chown=node:node nginx/default.conf.template ./
RUN sed "s|\${BACKEND_URL}|${BACKEND_URL}|g" default.conf.template > default.conf

# ---------- runtime: Chainguard nginx serving the static files ----------
# Minimal image: only nginx, no shell, no package manager. Runs as uid 65532
# (non-root) and listens on 8080. Node/npm are NOT in this image.
FROM cgr.dev/chainguard/nginx:latest AS runtime
EXPOSE 8080

# nginx config changes rarely; the built site changes on every code change -> last.
# The image ships /etc/nginx/conf.d/nginx.default.conf (also listening on 8080),
# so we overwrite that exact file instead of adding a second server block.
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=nginx-conf /app/default.conf /etc/nginx/conf.d/nginx.default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# (ENTRYPOINT/CMD are inherited from the nginx image.)
# No HEALTHCHECK: the image has no wget/curl to run one. Use the orchestrator's
# HTTP probe (GET / on :8080) instead.
