FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM nginx:stable-alpine AS runtime
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
COPY docs/dist/ /usr/share/nginx/html/docs/
COPY --chmod=755 tui/scripts/install.sh /usr/share/nginx/html/tui/scripts/install.sh
COPY tui/scripts/install.bat /usr/share/nginx/html/tui/scripts/install.bat

EXPOSE 80