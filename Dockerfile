FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-liberation \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

RUN groupadd -r app && useradd -r -g app -m app
WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY package.json ./
COPY server/ ./server/

RUN mkdir -p data && chown -R app:app /app
USER app

EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "server/index.js"]
