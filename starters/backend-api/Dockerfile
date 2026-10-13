# syntax=docker/dockerfile:1.7
# Build after scripts/vendor-kit.sh (Docker can't follow the src/modules symlinks out of the context).
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts && npm rebuild sharp @swc/core esbuild

FROM deps AS build
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npx tsc -p tsconfig.build.json && npm prune --omit=dev

FROM node:24-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN useradd --system --uid 10001 app
COPY --from=build --chown=app /app/node_modules ./node_modules
COPY --from=build --chown=app /app/dist ./dist
COPY --chown=app package.json ./
COPY --chown=app drizzle ./drizzle
USER app
EXPOSE 3000
# API pods set OUTBOX_RELAY=off and a separate worker deployment runs the same image with it on.
CMD ["node", "--preserve-symlinks", "dist/src/main.js"]
