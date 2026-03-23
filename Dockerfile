FROM node:20-alpine AS base
WORKDIR /app

# Habilita pnpm via corepack
RUN corepack enable

# Copia arquivos de dependência do pnpm
COPY package.json pnpm-lock.yaml ./

# ===================== DEVELOPMENT =====================
FROM base AS development
# Instala todas as dependências com base no lockfile
RUN pnpm install --frozen-lockfile

# Copia o restante do código
COPY . .

# Gera os artefatos do Prisma
RUN pnpm prisma generate

# Script de espera + migração + start
COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
CMD ["sh", "/app/docker-entrypoint.sh"]

# ===================== BUILD =====================
FROM base AS build
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm prisma generate
RUN pnpm build

# ===================== PRODUCTION =====================
FROM node:20-alpine AS production
WORKDIR /app
RUN corepack enable

# Copia package + lock do build
COPY --from=build /app/package.json /app/pnpm-lock.yaml ./

# Instala só prod
RUN pnpm install --frozen-lockfile --prod

# Copia artefatos buildados e prisma
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/prisma ./prisma

EXPOSE 3000
CMD ["node", "dist/main"]