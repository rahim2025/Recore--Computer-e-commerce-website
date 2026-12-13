FROM node:24-alpine AS base
WORKDIR /app

FROM base AS deps
# `npm ci` runs the postinstall hook (`prisma generate`), which needs the schema and config.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
# The build only imports the code; nothing connects to the database until a real request.
# This placeholder is scoped to this one command, so it is not baked into any image layer's env.
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm run build

# Full toolchain image used by compose to run `prisma migrate deploy`.
FROM builder AS migrator
CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
COPY --from=builder --chown=app:app /app/public ./public
USER app
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
