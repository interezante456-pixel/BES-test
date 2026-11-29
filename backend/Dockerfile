FROM node:20-slim

# Instalar dependencias para Puppeteer/Chromium
RUN apt-get update && apt-get install -y \
    chromium \
    fonts-ipafont-gothic \
    fonts-wqy-zenhei \
    fonts-thai-tlwg \
    fonts-kacst \
    fonts-freefont-ttf \
    libxss1 \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# Establecer variable de entorno para que Puppeteer use el Chromium instalado
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --ignore-scripts

COPY src ./src
COPY prisma ./prisma
COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY docker-entrypoint.sh ./

RUN ./node_modules/.bin/prisma generate
RUN npm run build

# Normalizar saltos de linea LF y permisos para el usuario no privilegiado node
RUN tr -d '\r' < docker-entrypoint.sh > /tmp/docker-entrypoint.sh \
    && mv /tmp/docker-entrypoint.sh docker-entrypoint.sh \
    && chmod +x docker-entrypoint.sh \
    && chown -R node:node /app
USER node

EXPOSE 3000

CMD ["/app/docker-entrypoint.sh"]
