FROM oven/bun:1-alpine

WORKDIR /app

# Install openssl — Prisma's query engine needs it on Alpine
RUN apk add --no-cache openssl

# Copy manifests first for layer caching. All workspace manifests are copied so
# bun can validate the frozen lockfile against the full workspace graph, even
# though only a subset is copied as source below.
COPY package.json bun.lock ./
COPY patches ./patches
COPY apps/server/package.json ./apps/server/
COPY apps/mobile/package.json ./apps/mobile/
COPY apps/admin/package.json ./apps/admin/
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

# Copy sources (at runtime these are overlaid by the compose bind mount for hot reload)
COPY tsconfig.base.json ./
COPY apps/server ./apps/server
COPY packages/models ./packages/models
COPY packages/helpers ./packages/helpers
COPY packages/insights ./packages/insights
COPY packages/patterns ./packages/patterns
COPY packages/awareness-engine ./packages/awareness-engine
COPY packages/utils ./packages/utils
COPY packages/translations ./packages/translations
COPY packages/astro ./packages/astro

# Generate prisma client at image build time
RUN bun --cwd apps/server prisma generate

EXPOSE 8472

CMD ["bun", "--cwd", "apps/server", "dev"]
