# CarMarket API

API de marketplace de carros construída com NestJS, TypeScript, Prisma e PostgreSQL.

## Tecnologias

- **NestJS** — framework principal
- **TypeScript** — tipagem estática
- **Prisma ORM** — acesso ao banco de dados
- **PostgreSQL** — banco de dados relacional
- **Swagger** — documentação da API
- **JWT + bcrypt** — autenticação segura
- **Docker** — containerização

## Pré-requisitos

- [Node.js 20+](https://nodejs.org/)
- [Docker](https://www.docker.com/) e Docker Compose

---

## Setup com Docker (recomendado)

### 1. Subir os containers

```bash
docker compose up -d --build
```

Isso sobe dois containers:
- `carmarket-api` — API NestJS na porta **3000**
- `carmarket-db` — PostgreSQL na porta **5432**

### 2. Executar migrations

```bash
docker compose exec api npx prisma migrate dev --name init
```

### 3. Popular o banco com dados de exemplo (seed)

```bash
docker compose exec api npx prisma db seed
```

### 4. Acessar

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/docs

### Comandos úteis (Docker)

```bash
# Ver logs da API em tempo real
docker compose logs -f api

# Reiniciar a API
docker compose restart api

# Parar tudo
docker compose down

# Parar e remover volumes (banco limpo)
docker compose down -v

# Reconstruir do zero
docker compose down -v && docker compose up -d --build

# Abrir shell dentro do container da API
docker compose exec api sh

# Abrir Prisma Studio (visual do banco)
docker compose exec api npx prisma studio
```

---

## Setup local (sem Docker)

> Requer um PostgreSQL rodando localmente.

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com suas credenciais:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/carmarket?schema=public"
PORT=3000
NODE_ENV=development
JWT_SECRET="TROQUE_PARA_UM_SECRET_FORTE_COM_PELO_MENOS_32_CHARS"
JWT_EXPIRES_IN="24h"
```

### 3. Gerar Prisma Client

```bash
npx prisma generate
```

### 4. Executar migrations

```bash
npx prisma migrate dev --name init
```

### 5. Popular o banco com dados de exemplo (seed)

```bash
npx prisma db seed
```

### 6. Iniciar a API

```bash
npm run start:dev
```

---

## Autenticação (JWT + bcrypt)

A API usa **JWT (JSON Web Token)** para autenticação e **bcrypt** (12 salt rounds) para hash de senhas.

### Fluxo de autenticação

```
1. POST /api/auth/register  →  Cria conta, retorna JWT
2. POST /api/auth/login     →  Faz login, retorna JWT
3. Usar o token no header:  Authorization: Bearer <token>
4. GET  /api/auth/me         →  Retorna perfil do usuário autenticado
```

### Exemplo prático

```bash
# 1. Registrar
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Teste","email":"teste@email.com","password":"Senha@123","role":"BUYER"}'

# 2. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"carlos@email.com","password":"Senha@123"}'

# 3. Usar token retornado
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"

# 4. Criar carro (requer SELLER ou ADMIN)
curl -X POST http://localhost:3000/api/cars \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{"title":"Carro teste","brand":"Honda","model":"Fit","year":2023,"price":85000,"mileage":10000,"color":"Azul","userId":"UUID_DO_SELLER"}'
```

### Regras da senha

- Mínimo 8 caracteres
- Pelo menos 1 letra maiúscula
- Pelo menos 1 letra minúscula
- Pelo menos 1 número
- Pelo menos 1 caractere especial (`@$!%*?&`)

### Segurança implementada

- Senhas hasheadas com **bcrypt** (12 salt rounds)
- JWT com **expiração** (24h) e **issuer** (`carmarket-api`)
- Password **nunca retornado** nas responses
- Validação de token em **toda rota protegida**
- Guard global: rotas são **protegidas por padrão** (usar `@Public()` para liberar)
- Mensagem de erro genérica no login ("Credenciais inválidas") para evitar enumeração de usuários

---

## Usuários e Roles

| Role | Descrição | Permissões |
|------|-----------|------------|
| `ADMIN` | Administrador | Acesso total (CRUD de tudo + listagem de usuários) |
| `SELLER` | Vendedor | Criar, editar e remover anúncios de carros |
| `BUYER` | Comprador | Visualizar carros, favoritar e enviar mensagens |

### Dados do seed

| Nome | E-mail | Role | Senha |
|------|--------|------|-------|
| Admin CarMarket | admin@carmarket.com | ADMIN | `Senha@123` |
| Carlos Vendedor | carlos@email.com | SELLER | `Senha@123` |
| Maria Vendedora | maria@email.com | SELLER | `Senha@123` |
| João Comprador | joao@email.com | BUYER | `Senha@123` |
| Ana Compradora | ana@email.com | BUYER | `Senha@123` |

Além de **5 carros**, **5 favoritos** e **8 mensagens** de exemplo.

---

## Endpoints

### Auth (`/api/auth`) — Rotas públicas

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/auth/register` | Pública | Registrar novo usuário |
| POST | `/api/auth/login` | Pública | Login (retorna JWT) |
| GET | `/api/auth/me` | Bearer | Perfil do usuário autenticado |

### Users (`/api/users`) — Requer autenticação

| Método | Rota | Role | Descrição |
|--------|------|------|-----------|
| GET | `/api/users` | ADMIN | Listar todos |
| GET | `/api/users/:id` | Autenticado | Buscar por ID |
| PATCH | `/api/users/:id` | Autenticado | Atualizar |
| DELETE | `/api/users/:id` | ADMIN | Remover |

### Cars (`/api/cars`)

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/cars` | ADMIN, SELLER | Criar anúncio |
| GET | `/api/cars` | Pública | Listar com filtros |
| GET | `/api/cars/:id` | Pública | Buscar por ID |
| PATCH | `/api/cars/:id` | ADMIN, SELLER | Atualizar |
| DELETE | `/api/cars/:id` | ADMIN, SELLER | Remover |

### Favorites (`/api/favorites`) — Requer autenticação

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/favorites` | Autenticado | Adicionar favorito |
| GET | `/api/favorites/user/:userId` | Autenticado | Listar favoritos |
| DELETE | `/api/favorites/:id` | Autenticado | Remover favorito |

### Messages (`/api/messages`) — Requer autenticação

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/messages` | Autenticado | Enviar mensagem |
| GET | `/api/messages/conversations/:userId` | Autenticado | Listar conversas |
| GET | `/api/messages/conversation/:userId/:otherUserId` | Autenticado | Ver conversa |
| GET | `/api/messages/:id` | Autenticado | Buscar por ID |
| PATCH | `/api/messages/:id/read` | Autenticado | Marcar como lida |
| DELETE | `/api/messages/:id` | Autenticado | Remover |

---

## Estrutura do Projeto

```
car-market/
├── prisma/
│   ├── schema.prisma              # Modelos do banco de dados
│   └── seed.ts                    # Seed com dados de exemplo
├── src/
│   ├── main.ts                    # Bootstrap (Swagger, validação, guards)
│   ├── app.module.ts              # Módulo raiz
│   ├── auth/                      # Autenticação (JWT + bcrypt)
│   ├── common/
│   │   ├── decorators/            # @Roles(), @Public(), @CurrentUser()
│   │   ├── dto/                   # DTOs compartilhados (paginação)
│   │   ├── filters/               # Tratamento centralizado de erros
│   │   ├── guards/                # RolesGuard (RBAC)
│   │   └── interceptors/          # Resposta padronizada
│   ├── prisma/                    # Módulo global do Prisma
│   ├── users/                     # Gerenciamento de usuários
│   ├── cars/                      # CRUD de carros
│   ├── favorites/                 # Favoritos
│   └── messages/                  # Mensagens
├── docker-compose.yml
├── Dockerfile
├── .env / .env.example
└── package.json
```

---

## Scripts npm

| Comando | Descrição |
|---------|-----------|
| `npm run start:dev` | Desenvolvimento com hot-reload |
| `npm run build` | Build de produção |
| `npm run start:prod` | Iniciar em produção |
| `npm run prisma:generate` | Gerar Prisma Client |
| `npm run prisma:migrate` | Executar migrations |
| `npm run prisma:seed` | Popular banco com dados de exemplo |
| `npm run prisma:studio` | Abrir Prisma Studio (visual do banco) |

---

## Prisma — Comandos úteis

```bash
# Gerar client após alterar o schema
npx prisma generate

# Criar nova migration após alterar o schema
npx prisma migrate dev --name nome_da_migration

# Aplicar migrations em produção
npx prisma migrate deploy

# Resetar banco (apaga tudo e recria)
npx prisma migrate reset

# Visualizar banco no navegador
npx prisma studio

# Popular banco com seed
npx prisma db seed
```
