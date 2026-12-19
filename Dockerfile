FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG APP_COMMIT=
RUN VITE_API_URL=/api APP_COMMIT=$APP_COMMIT npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Serves the app and hands /api to the backend container, which must be reachable as "be"
COPY ci/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
