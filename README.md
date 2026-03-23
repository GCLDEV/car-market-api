# CarMarket API

API de marketplace de carros construída com NestJS, TypeScript, Prisma e PostgreSQL.

## Tecnologias

| Categoria | Tecnologia |
|-----------|------------|
| Framework | NestJS 11 |
| Linguagem | TypeScript |
| Banco de dados | PostgreSQL + Prisma ORM |
| Autenticação | JWT + bcrypt |
| Documentação | Swagger |
| WebSocket | Socket.io (mensagens em tempo real) |
| Upload de imagens | Cloudinary |
| Push notifications | Expo Server SDK |
| Containerização | Docker + Docker Compose |

## Funcionalidades

- **Auth** — Registro, login, JWT, RBAC (ADMIN, SELLER, BUYER)
- **Usuários** — CRUD, listagem, atualização de perfil
- **Carros** — CRUD, listagem com filtros, imagens via Cloudinary
- **Favoritos** — Adicionar/remover carros dos favoritos
- **Mensagens** — Chat entre comprador e vendedor
- **WebSocket** — Mensagens em tempo real + indicador de digitação
- **Notificações in-app** — Mensagens, atualizações de carro, favoritos
- **Push notifications** — Notificações via Expo Push (FCM/APNs)
- **Upload** — Imagens de carros via Cloudinary

---

## Pré-requisitos

- [Node.js 20+](https://nodejs.org/)
- [Docker](https://www.docker.com/) e Docker Compose (recomendado)

---

## Setup com Docker (recomendado)

### 1. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com as credenciais do Cloudinary e JWT. O Docker usa as variáveis de `.env`.

### 2. Subir os containers

```bash
docker compose up -d --build
```

Containers:
- **carmarket-api** — API na porta **3000**
- **carmarket-db** — PostgreSQL na porta **5432**

### 3. Executar migrations

```bash
docker compose exec api npx prisma migrate deploy
```

### 4. Popular o banco (seed)

```bash
docker compose exec api npx prisma db seed
```

### 5. Acessar

- **API:** http://localhost:3000/api
- **Swagger:** http://localhost:3000/docs

### Comandos Docker

```bash
docker compose logs -f api      # Logs em tempo real
docker compose restart api      # Reiniciar API
docker compose down             # Parar tudo
docker compose down -v          # Parar e remover volumes (banco limpo)
docker compose exec api npx prisma studio   # Prisma Studio
```

---

## Setup local (sem Docker)

> Requer PostgreSQL rodando localmente.

```bash
pnpm install
cp .env.example .env
# Edite .env com DATABASE_URL, JWT_SECRET, CLOUDINARY_*
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
pnpm run start:dev
```

---

## Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | URL do PostgreSQL |
| `PORT` | Porta da API (padrão: 3000) |
| `JWT_SECRET` | Chave para assinatura do JWT (mín. 32 caracteres) |
| `JWT_EXPIRES_IN` | Expiração do token (ex: `24h`) |
| `CLOUDINARY_NAME` | Cloud name (dashboard Cloudinary) |
| `CLOUDINARY_KEY` | API Key |
| `CLOUDINARY_SECRET` | API Secret |
| `CLOUDINARY_FOLDER` | Pasta no Cloudinary (ex: `car-hub`) |

---

## Autenticação (JWT)

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/auth/register` | POST | Registrar usuário |
| `/api/auth/login` | POST | Login (retorna JWT) |
| `/api/auth/me` | GET | Perfil (requer Bearer) |

Header: `Authorization: Bearer <token>`

---

## Endpoints

### Auth
| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/auth/register` | Pública | Registrar |
| POST | `/api/auth/login` | Pública | Login |
| GET | `/api/auth/me` | Bearer | Perfil |

### Users
| Método | Rota | Role | Descrição |
|--------|------|------|-----------|
| GET | `/api/users` | ADMIN | Listar todos |
| GET | `/api/users/:id` | Autenticado | Buscar por ID |
| PATCH | `/api/users/:id` | Autenticado | Atualizar |
| DELETE | `/api/users/:id` | ADMIN | Remover |

### Cars
| Método | Rota | Role | Descrição |
|--------|------|------|-----------|
| POST | `/api/cars` | ADMIN, SELLER | Criar |
| GET | `/api/cars` | Pública | Listar (filtros) |
| GET | `/api/cars/list/my` | SELLER, ADMIN | Meus anúncios |
| GET | `/api/cars/:id` | Pública | Buscar por ID |
| PATCH | `/api/cars/:id` | ADMIN, SELLER | Atualizar |
| DELETE | `/api/cars/:id` | ADMIN, SELLER | Remover |

### Favorites
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/favorites` | Adicionar favorito |
| GET | `/api/favorites/user/:userId` | Listar favoritos |
| DELETE | `/api/favorites/:id` | Remover |

### Messages
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/messages` | Enviar mensagem |
| GET | `/api/messages/conversations/:userId` | Listar conversas |
| GET | `/api/messages/conversation/:userId/:otherUserId` | Mensagens da conversa |
| GET | `/api/messages/:id` | Buscar mensagem |
| PATCH | `/api/messages/:id/read` | Marcar como lida |
| DELETE | `/api/messages/:id` | Remover |

### Notifications
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/notifications` | Listar notificações |
| PATCH | `/api/notifications/read-all` | Marcar todas como lidas |
| PATCH | `/api/notifications/:id/read` | Marcar uma como lida |

### Push
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/push/register` | Registrar push token (Expo) |

### Upload
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/upload/image` | Upload de imagem (Cloudinary) |

---

## WebSocket (Socket.io)

**URL:** `ws://localhost:3000` (mesmo host da API)

### Eventos

| Evento | Descrição |
|--------|-----------|
| `message:send` | Enviar mensagem |
| `message:new` | Nova mensagem recebida |
| `typing:start` | Usuário começou a digitar |
| `typing:stop` | Usuário parou de digitar |

Autenticação via query ou handshake com token JWT.

---

## Estrutura do projeto

```
car-market-api/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── auth/
│   ├── users/
│   ├── cars/
│   ├── favorites/
│   ├── messages/          # REST + Gateway WebSocket
│   ├── notifications/
│   ├── push/              # Expo Push
│   ├── upload/            # Cloudinary
│   └── common/
├── docker-compose.yml
├── Dockerfile
└── package.json
```

---

## Seed (dados de exemplo)

| Usuário | E-mail | Role | Senha |
|---------|--------|------|-------|
| Admin | admin@carmarket.com | ADMIN | `Senha@123` |
| Carlos | carlos@email.com | SELLER | `Senha@123` |
| Maria | maria@email.com | SELLER | `Senha@123` |
| João | joao@email.com | BUYER | `Senha@123` |
| Ana | ana@email.com | BUYER | `Senha@123` |

Inclui carros, favoritos e mensagens de exemplo.

---

## Scripts

| Comando | Descrição |
|---------|-----------|
| `pnpm run start:dev` | Desenvolvimento (hot-reload) |
| `pnpm run build` | Build de produção |
| `pnpm run start:prod` | Iniciar produção |
| `pnpm run prisma:generate` | Gerar Prisma Client |
| `pnpm run prisma:migrate` | Migrations |
| `pnpm run prisma:studio` | Prisma Studio |
| `pnpm run prisma:seed` | Executar seed |
