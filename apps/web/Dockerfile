# Marketing + legal site (apps/web) — separate Railway service from the API
# server and the admin SPA.
#
# The legal pages are rendered from `.claude/legal/*.md` at BUILD time, so that
# directory must be present in the build stage or the build fails.
FROM oven/bun:1-alpine AS build

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Copy manifests first for layer caching. All workspace manifests are copied so
# bun can validate the frozen lockfile against the full workspace graph, even
# though only the packages the web app consumes are copied as source below.
COPY package.json bun.lock ./
COPY patches ./patches
COPY apps/web/package.json ./apps/web/
COPY apps/admin/package.json ./apps/admin/
COPY apps/server/package.json ./apps/server/
COPY apps/mobile/package.json ./apps/mobile/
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

# Copy the sources the web build resolves. `@tides/styleguide` is imported by
# deep path (never the barrel, which pulls in react-native-reanimated).
COPY tsconfig.base.json ./
COPY apps/web ./apps/web
COPY packages/styleguide ./packages/styleguide
COPY packages/translations ./packages/translations
COPY packages/utils ./packages/utils

# Source of truth for the published legal pages. Only the published documents
# are copied: Next's file tracing cannot resolve the dynamic path in
# `read-legal-document.ts`, so it traces the whole directory into the
# standalone output, and the runtime stage copies that wholesale. Copying the
# internal working documents (DPIA, audits, self-reviews) here would ship them
# inside the production image.
COPY .claude/legal/privacy.md .claude/legal/terms.md ./.claude/legal/
COPY .claude/legal/es ./.claude/legal/es
COPY .claude/legal/pt-br ./.claude/legal/pt-br

RUN bun --cwd apps/web build

# --- Runtime: Next standalone server --------------------------------------
FROM oven/bun:1-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public

ENV PORT=4174
ENV HOSTNAME=0.0.0.0
EXPOSE 4174

CMD ["bun", "apps/web/server.js"]
