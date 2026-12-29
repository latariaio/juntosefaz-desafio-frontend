FROM node:22-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# MOCK: liga os botões do simulador de pagamento na tela do pedido
ARG VITE_ENABLE_SIMULATOR=false
ENV VITE_ENABLE_SIMULATOR=$VITE_ENABLE_SIMULATOR
RUN npm run build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
