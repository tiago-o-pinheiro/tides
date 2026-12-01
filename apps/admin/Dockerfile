# Admin SPA (apps/admin) — separate Railway service from the API server.
#
# Vite INLINES `import.meta.env.VITE_*` at build time, so VITE_API_BASE_URL and
# VITE_GOOGLE_WEB_CLIENT_ID must be present during `vite build`. They are passed
# as build ARGs (set them as Railway service variables; Railway forwards service
# variables as Docker build args). They are NOT runtime config — rebuild to
# change them.
FROM oven/bun:1-alpine AS build

WORKDIR /app

# Build-time public config (inlined into the bundle).
ARG VITE_API_BASE_URL
ARG VITE_GOOGLE_WEB_CLIENT_ID
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_GOOGLE_WEB_CLIENT_ID=$VITE_GOOGLE_WEB_CLIENT_ID

# Copy manifests first for layer caching. All workspace manifests are copied so
# bun can validate the frozen lockfile against the full workspace graph, even
# though only the packages the admin app consumes are copied as source below.
COPY package.json bun.lock ./
COPY patches ./patches
COPY apps/admin/package.json ./apps/admin/
COPY apps/server/package.json ./apps/server/
COPY apps/mobile/package.json ./apps/mobile/
COPY apps/web/package.json ./apps/web/
COPY packages/models/package.json ./packages/models/
COPY packages/astro/package.json ./packages/astro/
COPY packages/helpers/package.json ./packages/helpers/
COPY packages/insights/package.json ./packages/insights/
COPY packages/patterns/package.json ./packages/patterns/
COPY packages/awareness-engine/package.json ./packages/awareness-engine/
COPY packages/utils/package.json ./packages/utils/
COPY packages/translations/package.json ./packages/translations/
COPY packages/http-client/package.json ./packages/http-client/
COPY packages/react-kit/package.json ./packages/react-kit/
COPY packages/styleguide/package.json ./packages/styleguide/
COPY packages/ui/package.json ./packages/ui/

RUN bun install --frozen-lockfile

# Copy the sources the admin build resolves (it imports these workspace
# packages directly from source via Vite aliases).
COPY tsconfig.base.json ./
COPY apps/admin ./apps/admin
COPY packages/models ./packages/models
COPY packages/utils ./packages/utils
COPY packages/helpers ./packages/helpers
COPY packages/http-client ./packages/http-client
COPY packages/react-kit ./packages/react-kit
COPY packages/styleguide ./packages/styleguide

RUN bun --cwd apps/admin build

# --- Runtime: serve the static bundle with SPA fallback -------------------
FROM oven/bun:1-alpine AS runtime

WORKDIR /app

# `serve -s` rewrites unknown paths to index.html (SPA history fallback).
RUN bun add --global serve

COPY --from=build /app/apps/admin/dist ./dist

ENV PORT=4173
EXPOSE 4173

CMD ["sh", "-c", "serve -s dist -l ${PORT}"]
