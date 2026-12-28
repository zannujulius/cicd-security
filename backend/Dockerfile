# syntax=docker/dockerfile:1

# Layers are ordered from "changes almost never" (top) to "changes every commit"
# (bottom). Docker reuses a cached layer until something above it changes, so
# source-code edits only rebuild the last few cheap layers.

# ---------- base: OS + Node + user/permissions (rarely changes) ----------
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
# the unprivileged "node" user (uid 1000) ships with the image; give it the
# workdir once, here, so nothing below needs chown/chmod and we never run as root
RUN chown node:node /app
USER node

# ---------- deps: production dependencies (changes when package*.json changes) ----------
FROM base AS deps
COPY --chown=node:node package.json package-lock.json ./
# BuildKit cache mount keeps npm's download cache between builds
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --omit=dev

# ---------- runtime: final image ----------
FROM base AS runtime
# metadata-only instructions: they add no files, and sit above the COPYs so
# they are never rebuilt because of code changes
ENV NODE_ENV=production \
    PORT=4000
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:${PORT}/api/health || exit 1

# dependencies (change occasionally) ...
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
# ... then the application code (changes most often) last
# package.json is needed at runtime for "type": "module"
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src

# run node directly (not via npm) so it is PID 1 and receives SIGTERM
CMD ["node", "src/server.js"]
