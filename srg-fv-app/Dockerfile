FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite writes these into the files, so changing them needs a new build
ARG VITE_BACKEND_URL
ARG VITE_KEYCLOAK_URL
ARG VITE_KEYCLOAK_REALM
ARG VITE_KEYCLOAK_CLIENT
RUN npm run build

FROM caddy:2-alpine
# Part of the image, so that a changed Caddyfile replaces the container
COPY --from=deploy Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
