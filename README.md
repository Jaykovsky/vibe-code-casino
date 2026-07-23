# Vibe Coders Casino v2

Reescritura completa a TypeScript de Vibe Coders Casino: frontend en Vite + React
+ Tailwind CSS v4 con estructura por *features*, backend en Express + Prisma con
autenticación vía **better-auth**, y un motor de juego "provably fair" nuevo.
Todo dockerizado.

## Qué cambió respecto al proyecto original

- **TypeScript de punta a punta** (antes JS puro en frontend y backend).
- **Autenticación con better-auth** (antes JWT hecho a mano + bcrypt). Se usa el
  plugin `username` para mantener el login por nombre de usuario. Sesiones por
  cookie httpOnly en vez de tokens guardados en `localStorage`.
- **Estructura por features** en ambos lados (`features/auth`, `features/games/*`,
  `features/wallet`, etc.) en vez de carpetas planas `routes/`, `models/`,
  `services/`.
- **Prisma con `Decimal`** para dinero (antes `Float`, con riesgo de errores de
  redondeo).
- **Motor de apuestas atómico**: los cambios de saldo usan un `updateMany`
  condicionado (`WHERE balance >= monto`) dentro de una transacción de Prisma,
  así que dos apuestas simultáneas del mismo usuario nunca pueden dejar el saldo
  en negativo, sin necesidad de locks explícitos.
- **Provably fair real**: cada ronda genera un `serverSeed` aleatorio, publica su
  hash SHA-256 *antes* de jugar, deriva el resultado con HMAC-SHA256 y revela el
  seed al terminar la ronda para que cualquiera pueda verificarlo. Antes el RNG
  era `Math.random()` sin ningún rastro auditable.
- **Blackjack con mazo real de 52 cartas barajado** (antes cada carta se sacaba
  de forma independiente con reemplazo, lo cual permitía cartas repetidas de
  forma poco realista). Se agregó la opción de **doblar apuesta**.
- **Tragamonedas con jackpot**: 💎💎💎 ahora paga 25x además de las combinaciones
  normales.
- **Catálogo de juegos como configuración** (`features/games/catalog.ts`) en vez
  de tablas `game` / `game_status` en la base de datos — activar/desactivar un
  juego o ajustar límites de apuesta ya no requiere una migración.
- **Rate limiting** por usuario en las rutas de juego y en las de auth.
- **Validación con Zod** en todos los endpoints.
- **Dockerizado**: `docker-compose.yml` levanta Postgres, backend y frontend
  (nginx sirviendo el build de Vite) con un solo comando.

## Estructura

```
casino/
  backend/
    prisma/schema.prisma       # better-auth + dominio del casino
    src/
      lib/                     # env, prisma client, auth (better-auth)
      middleware/               # sesión, validación, rate limit, errores
      shared/                   # fairness engine, dinero, HttpError
      features/
        wallet/                 # saldo, recarga diaria, historial
        games/
          catalog.ts
          engine/betting.ts     # débito/crédito atómico + registro de rondas
          dice/ slots/ blackjack/
  frontend/
    src/
      shared/
        api/client.ts           # fetch wrapper (cookies de sesión)
        auth/authClient.ts       # cliente better-auth (login/registro)
        wallet/WalletContext.tsx # saldo en vivo, compartido por toda la app
        components/              # Navbar, PrivateRoute
      features/
        landing/ auth/ lobby/ history/
        games/dice/ games/slots/ games/blackjack/
  docker-compose.yml
```

## Correr en local (sin Docker)

Requisitos: Node 20+, Postgres 14+.

```bash
# 1. Backend
cd backend
cp .env.example .env      # edita DATABASE_URL y BETTER_AUTH_SECRET
npm install
npx prisma migrate dev --name init
npm run prisma:seed       # crea usuario demo/demo1234 (opcional)
npm run dev                # http://localhost:4000

# 2. Frontend (otra terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## Correr con Docker

```bash
cp backend/.env.example backend/.env   # opcional, docker-compose ya trae defaults
export BETTER_AUTH_SECRET=$(openssl rand -base64 32)
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:4000
- Postgres: localhost:5432 (usuario/clave `casino`)

La primera vez que el contenedor `backend` arranca corre
`prisma migrate deploy` automáticamente. Para crear el usuario demo dentro de
Docker: `docker compose exec backend npm run prisma:seed`.

## Nota sobre este entorno de generación

Este sandbox no tiene acceso a `binaries.prisma.sh` (solo al registro de npm),
así que aquí no se pudo ejecutar `npx prisma generate` ni una compilación TS
completa del backend. El código fue revisado a mano con cuidado, pero corre
`npm install && npx prisma generate && npm run typecheck` en tu máquina o en
CI antes de desplegar a producción, por si acaso.
