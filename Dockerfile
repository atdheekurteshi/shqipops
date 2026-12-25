FROM node:24-bookworm-slim AS base
WORKDIR /app
RUN npm install -g bun@1.4.5
COPY package.json bun.lock ./

FROM base AS build
RUN bun install --frozen-lockfile
COPY . .
RUN npm run build

FROM base AS deps
RUN bun install --frozen-lockfile --production

FROM litestream/litestream:0.5.21 AS litestream

FROM node:24-bookworm-slim
ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/data/shqipops.db
WORKDIR /app
COPY --from=litestream /usr/local/bin/litestream /usr/local/bin/litestream
# Litestream needs the system CA certificates to reach the backup bucket over HTTPS.
COPY --from=litestream /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
# Read at runtime by the content audit on /diagnostics.
COPY src/data/lessons.ts ./src/data/lessons.ts
COPY docker/litestream.yml /etc/litestream.yml
COPY docker/entrypoint.sh docker/check-backup.sh /usr/local/bin/

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
ENTRYPOINT ["entrypoint.sh"]
