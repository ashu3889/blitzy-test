FROM node:22-alpine AS build
WORKDIR /app
# Manifests first so the dependency layer is cached independently of source edits.
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runtime
# Express emits err.stack from its built-in handler unless NODE_ENV is production.
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
# Production dependencies only: no TypeScript, test or dev tooling reaches the shipped image.
RUN npm ci --omit=dev
# The compiled output is the only artefact crossing from the build stage, owned by the unprivileged user.
COPY --from=build --chown=node:node /app/dist ./dist
EXPOSE 3000
USER node
# Exec form: signals reach Node directly, not a shell wrapper. Node ignores SIGTERM while it is
# PID 1 unless the app installs a handler, so a prompt shutdown needs `docker run --init`.
CMD ["node", "dist/server.js"]
