# syntax=docker/dockerfile:1

# Layers are ordered from "changes almost never" (top) to "changes every commit"
# (bottom). Docker reuses a cached layer until something above it changes, so
# source-code edits only rebuild the last few cheap layers.

# ---------- base: Chainguard Node + non-root user (rarely changes) ----------
# Chainguard images are minimal: no apk/package manager, no wget/curl, no yarn,
# and they run as a non-root user (node, uid 65532) out of the box.
# /app already belongs to that user, so no chown/chmod layer is needed.
FROM cgr.dev/chainguard/node:latest AS base
WORKDIR /app
USER node

# ---------- deps: production dependencies (changes when package*.json changes) ----------
FROM base AS deps
COPY --chown=node:node package.json package-lock.json ./
# BuildKit cache mount keeps npm's download cache between builds
RUN --mount=type=cache,target=/home/node/.npm,uid=65532,gid=65532 \
    npm ci --omit=dev

# ---------- runtime: final image ----------
FROM base AS runtime
# metadata-only instructions: they add no files, and sit above the COPYs so
# they are never rebuilt because of code changes
ENV NODE_ENV=production \
    PORT=4000
EXPOSE 4000
# no wget/curl in the image, so the health check is a tiny node one-liner
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD ["/usr/bin/node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

# dependencies (change occasionally) ...
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
# ... then the application code (changes most often) last
# package.json is needed at runtime for "type": "module"
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src

# The image's ENTRYPOINT is already /usr/bin/node, so CMD is just the script.
# node runs as PID 1 and receives SIGTERM directly (graceful shutdown).
CMD ["src/server.js"]
