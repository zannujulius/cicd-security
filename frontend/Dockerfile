# syntax=docker/dockerfile:1

# Layers are ordered from "changes almost never" (top) to "changes every commit"
# (bottom) so Docker can reuse cached layers.

# ---------- base: OS + Node + user/permissions (rarely changes) ----------
ARG NODE_VERSION=22
ARG NGINX_VERSION=stable
FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
RUN chown node:node /app
USER node

# ---------- deps: all dependencies (changes when package*.json changes) ----------
FROM base AS deps
COPY --chown=node:node package.json package-lock.json ./
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci

# ---------- build: compile the static site (changes with the source) ----------
FROM deps AS build
# config files change less often than src/, so they come first
COPY --chown=node:node index.html vite.config.js ./
COPY --chown=node:node public ./public
COPY --chown=node:node src ./src
RUN npm run build

# ---------- runtime: nginx serving the static files ----------
# "unprivileged" variant: runs as a non-root user and listens on 8080.
# Node/npm are NOT in this image, only nginx + the built files.
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION}-alpine AS runtime
# where /api requests are proxied to; override at `docker run -e BACKEND_URL=...`
ENV BACKEND_URL=http://backend:4000
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1

# nginx config changes rarely; the built site changes on every code change -> last
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
# (CMD/ENTRYPOINT are inherited from the nginx image)
