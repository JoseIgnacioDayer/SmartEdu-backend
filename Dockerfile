FROM node:20-alpine

# Prisma requiere OpenSSL en Alpine
RUN apk add --no-cache openssl

WORKDIR /app

# Copiamos dependencias y esquema primero para aprovechar la caché de Docker
COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

RUN npm install
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" npx prisma generate

# Copiamos el resto del código fuente
COPY . .

EXPOSE 3000

# Sincroniza tablas, carga datos iniciales (upsert) y levanta en modo watch
CMD ["sh", "-c", "npx prisma db push && npm run db:seed && npm run dev"]