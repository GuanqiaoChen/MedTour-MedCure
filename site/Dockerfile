# Production image for global.clintraj.icu: the static Astro build served by Caddy on :8080.
# The ClinTraj edge Caddy terminates TLS and proxies to this container on the Docker network.

FROM node:24-alpine AS build
WORKDIR /app
ENV ASTRO_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY astro.config.mjs ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM caddy:2-alpine
# Port 8080 needs no privileges. Removing the file capability lets Caddy start with every capability dropped.
RUN setcap -r /usr/bin/caddy
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 8080
