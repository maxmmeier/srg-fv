FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY scripts ./scripts
COPY db ./db
COPY src/assets ./src/assets
COPY --from=build /app/out ./out
USER node
# Same as npm start, but the server receives the stop signal directly
CMD ["sh", "-c", "node scripts/migrate.mjs && exec node out/server.js"]
