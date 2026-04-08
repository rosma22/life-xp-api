# Real Life Missions — Backend

> 🇪🇸 [Español](#español) · 🇬🇧 [English](#english)

---

<a name="español"></a>
# 🇪🇸 Español

API REST serverless para una app de gamificación de hábitos. Los usuarios reciben misiones diarias, las completan, ganan XP y suben de nivel.

## Stack

- **Runtime:** Node.js 20 + TypeScript
- **Framework:** Serverless Framework v3 (AWS Lambda + API Gateway)
- **Base de datos:** MySQL 8 (via `mysql2`)
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Tests:** Jest + ts-jest

## Estructura del proyecto

```
├── functions/        # Handlers de Lambda (entry points)
│   ├── users.ts      # Auth y perfil de usuario
│   ├── missions.ts   # Misiones
│   └── scheduler.ts  # Cron job diario
├── users/            # Lógica de negocio de usuarios
├── missions/         # Lógica de negocio de misiones
├── progress/         # Cálculo de XP y niveles
├── middleware/       # Autenticación JWT (requireAuth)
├── db/               # Repositorios y conexión a MySQL
├── shared/           # Tipos compartidos y utilidades
└── serverless.yml    # Configuración de infraestructura
```

## Requisitos previos

- Node.js 20+
- MySQL 8 corriendo localmente
- `serverless` CLI instalado globalmente (`npm i -g serverless`)

## Instalación

```bash
npm install
```

## Configuración

Crea un archivo `.env` en la raíz (o edita el existente):

```env
JWT_SECRET=tu-secreto-seguro
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu-password
DB_NAME=life_missions
DB_PORT=3306
```

## Base de datos

Inicializa el esquema y los datos de seed:

```bash
mysql -u root -p life_missions < db/schema.sql
```

Esto crea las tablas `users`, `missions`, `user_missions`, `user_progress` e inserta 6 misiones de ejemplo.

## Desarrollo local

```bash
npm run dev
```

El servidor arranca en `http://localhost:3000`.

## Build y deploy

```bash
# Compilar TypeScript
npm run build

# Deploy a AWS (requiere credenciales configuradas)
npm run deploy

# Deploy a un stage específico
serverless deploy --stage prod
```

## Tests

```bash
npm test
```

## API Reference

Todas las rutas protegidas requieren el header:
```
Authorization: Bearer <token>
```

### Auth

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/auth/register` | Registrar usuario |
| `POST` | `/auth/login` | Iniciar sesión, devuelve JWT |

**POST /auth/register**
```json
{ "email": "user@example.com", "username": "player1", "password": "secret" }
```

**POST /auth/login**
```json
{ "email": "user@example.com", "password": "secret" }
```

### Usuarios (protegido)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/users/profile` | Obtener perfil del usuario autenticado |
| `PATCH` | `/users/profile` | Actualizar perfil |
| `GET` | `/users/progress` | Obtener XP, nivel y racha actual |

### Misiones (protegido)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/missions` | Listar todas las misiones disponibles |
| `GET` | `/missions/daily` | Obtener las misiones asignadas hoy |
| `POST` | `/missions/select` | Seleccionar misiones manualmente |
| `POST` | `/missions/{id}/complete` | Marcar una misión como completada |

**POST /missions/select**
```json
{ "missionIds": ["m-easy-1", "m-medium-1"] }
```

## Sistema de progresión

La curva de niveles sigue la fórmula: `XP requerido para nivel n = n*(n-1)/2 * 100`

| Nivel | XP total requerido |
|-------|--------------------|
| 1 | 0 |
| 2 | 100 |
| 3 | 300 |
| 4 | 600 |
| n | n*(n-1)/2 * 100 |

Las misiones otorgan XP según su dificultad: easy (15–20 XP), medium (50–60 XP), hard (100–120 XP).

## Scheduler

Un cron job se ejecuta diariamente a las 00:00 UTC (`cron(0 0 * * ? *)`) para asignar automáticamente misiones a todos los usuarios activos.

---

<a name="english"></a>
# 🇬🇧 English

Serverless REST API for a habit gamification app. Users receive daily missions, complete them, earn XP, and level up.

## Stack

- **Runtime:** Node.js 20 + TypeScript
- **Framework:** Serverless Framework v3 (AWS Lambda + API Gateway)
- **Database:** MySQL 8 (via `mysql2`)
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Tests:** Jest + ts-jest

## Project structure

```
├── functions/        # Lambda handlers (entry points)
│   ├── users.ts      # Auth and user profile
│   ├── missions.ts   # Missions
│   └── scheduler.ts  # Daily cron job
├── users/            # User business logic
├── missions/         # Mission business logic
├── progress/         # XP and level calculation
├── middleware/       # JWT authentication (requireAuth)
├── db/               # Repositories and MySQL connection
├── shared/           # Shared types and utilities
└── serverless.yml    # Infrastructure configuration
```

## Prerequisites

- Node.js 20+
- MySQL 8 running locally
- `serverless` CLI installed globally (`npm i -g serverless`)

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file at the root (or edit the existing one):

```env
JWT_SECRET=your-secure-secret
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your-password
DB_NAME=life_missions
DB_PORT=3306
```

## Database

Initialize the schema and seed data:

```bash
mysql -u root -p life_missions < db/schema.sql
```

This creates the `users`, `missions`, `user_missions`, `user_progress` tables and inserts 6 sample missions.

## Local development

```bash
npm run dev
```

Server starts at `http://localhost:3000`.

## Build and deploy

```bash
# Compile TypeScript
npm run build

# Deploy to AWS (requires configured credentials)
npm run deploy

# Deploy to a specific stage
serverless deploy --stage prod
```

## Tests

```bash
npm test
```

## API Reference

All protected routes require the header:
```
Authorization: Bearer <token>
```

### Auth

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Log in, returns JWT |

**POST /auth/register**
```json
{ "email": "user@example.com", "username": "player1", "password": "secret" }
```

**POST /auth/login**
```json
{ "email": "user@example.com", "password": "secret" }
```

### Users (protected)

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/users/profile` | Get authenticated user's profile |
| `PATCH` | `/users/profile` | Update profile |
| `GET` | `/users/progress` | Get XP, level and current streak |

### Missions (protected)

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/missions` | List all available missions |
| `GET` | `/missions/daily` | Get today's assigned missions |
| `POST` | `/missions/select` | Manually select missions |
| `POST` | `/missions/{id}/complete` | Mark a mission as completed |

**POST /missions/select**
```json
{ "missionIds": ["m-easy-1", "m-medium-1"] }
```

## Progression system

The level curve follows the formula: `XP required for level n = n*(n-1)/2 * 100`

| Level | Total XP required |
|-------|-------------------|
| 1 | 0 |
| 2 | 100 |
| 3 | 300 |
| 4 | 600 |
| n | n*(n-1)/2 * 100 |

Missions award XP based on difficulty: easy (15–20 XP), medium (50–60 XP), hard (100–120 XP).

## Scheduler

A cron job runs daily at 00:00 UTC (`cron(0 0 * * ? *)`) to automatically assign missions to all active users.
