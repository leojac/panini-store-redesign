FROM node:22.23.5-alpine AS deps
WORKDIR /app
ENV HUSKY=0
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS builder
ARG VITE_BASE_HREF=/
ENV VITE_BASE_HREF=$VITE_BASE_HREF
COPY . .
RUN npm run verify

FROM nginx:1.30.9-alpine AS production
ARG VITE_BASE_HREF=/
ENV VITE_BASE_HREF=$VITE_BASE_HREF
# nginx procesa las plantillas con las variables de entorno (${VITE_BASE_HREF}).
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY security-headers.conf /etc/nginx/security-headers.conf
COPY --from=builder /app/dist /usr/share/nginx/html${VITE_BASE_HREF}
# Este script genera config.js y luego delega en el entrypoint original de nginx.
COPY docker-entrypoint.sh /app-entrypoint.sh
RUN chmod +x /app-entrypoint.sh
ENTRYPOINT ["/app-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
HEALTHCHECK CMD wget -qO /dev/null "http://127.0.0.1${VITE_BASE_HREF}health" || exit 1
