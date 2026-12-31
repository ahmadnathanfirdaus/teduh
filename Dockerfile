FROM oven/bun:1.3.12-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY api/package.json api/
COPY web/package.json web/
# The project links the framework from a folder next to it. The image takes it from npm.
RUN sed -i 's/"link:compose-typescript"/"^1.0.0"/' web/package.json && bun install
COPY . .
# COPY brought the original back. Only its line about the framework differs, and that is installed.
# The build starts the API by itself, because the pages are filled from it.
RUN bun run build

# The API has no packages to install.
FROM oven/bun:1.3.12-alpine AS api
WORKDIR /app/api
ENV NODE_ENV=production API_DATABASE=/data/teduh.db
RUN mkdir /data && chown bun:bun /data
COPY api/package.json ./
COPY api/src src
COPY api/seed seed
COPY api/migrations migrations
COPY api/scripts scripts
USER bun
VOLUME /data
EXPOSE 8790
CMD ["bun", "src/main.ts"]

# Makes the pages that take a form. The build has put everything into one folder, so nothing is installed here.
FROM oven/bun:1.3.12-alpine AS server
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/web/dist dist
COPY --from=build /app/web/dist-server dist-server
USER bun
EXPOSE 3000
CMD ["bun", "dist-server/server.mjs"]

FROM nginxinc/nginx-unprivileged:1-alpine-slim AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/web/dist /usr/share/nginx/html
EXPOSE 8080
