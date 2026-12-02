# StarPaws — Cosmic Pet Adoption

StarPaws is a full-stack cosmic pet adoption platform. Users can explore 180+ seeded alien creatures with server-side search, multi-facet filtering, sorting, and pagination, save favorites (both as guests and authenticated keepers), design custom habitats, preview server-verified compatibility reports before adopting, and review sanctuary telemetry on a live dashboard.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router (data router with nested routes & lazy pages), TanStack Query, Redux Toolkit, Ant Design, CSS Modules, `vite-plugin-pwa` (Workbox)
- **Backend:** Node.js, Express 5, TypeScript, Drizzle ORM, `pg`, Zod, `bcryptjs`, `jsonwebtoken`, `cors`, `helmet`, Vitest
- **Database:** PostgreSQL (local Docker Compose or Supabase Postgres via pooler URL with SSL)

## Local Setup

### 1. Prerequisites

- Node.js 20+
- Docker (or a running PostgreSQL instance)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Start PostgreSQL and run migrations + seed:

```bash
docker compose up -d
npm run db:migrate
npm run seed
```

### 4. Run Development Servers

```bash
npm run dev:backend
npm run dev:frontend
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`

### 5. Quality Checks

```bash
npm run lint
npm run test
npm run build
npm run format:check
```

## Environment Variables

### Backend (`backend/.env`)

| Name               | Description                                                                                                                        | Example                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `DATABASE_URL`     | PostgreSQL / Supabase pooler connection string                                                                                     | `postgresql://starpaws:starpaws@localhost:55432/starpaws` |
| `DATABASE_SSL`     | Enable TLS (`true` for Supabase Postgres)                                                                                          | `false`                                                   |
| `JWT_SECRET`       | Secret used to sign/verify JWT tokens (16+ chars)                                                                                  | `replace-with-a-long-random-secret`                       |
| `CORS_ORIGIN`      | Comma-separated allowed frontend origins                                                                                           | `http://localhost:5173`                                   |
| `COOKIE_SAME_SITE` | Session cookie SameSite policy (`lax` when frontend proxies `/api`; `none` only for direct cross-site calls, which requires HTTPS) | `lax`                                                     |
| `PORT`             | HTTP server port                                                                                                                   | `8080`                                                    |

The session JWT is stored in an `httpOnly` cookie and is never exposed to JavaScript. `Secure` is enabled automatically when `NODE_ENV=production`; `SameSite` comes from `COOKIE_SAME_SITE`. Unsafe requests from untrusted `Origin` headers are rejected with `403`.

### Frontend (`frontend/.env`)

| Name           | Description                          | Example                 |
| -------------- | ------------------------------------ | ----------------------- |
| `VITE_API_URL` | Base URL of the StarPaws Express API | `http://localhost:8080` |

Leave `VITE_API_URL` unset in production when Vercel proxies `/api/*` to Render; the client then uses same-origin requests and the session cookie stays first-party.

## Deployment

### Database (Supabase Postgres)

1. Create a Supabase project and copy the **Transaction/Session Pooler** Postgres URI.
2. Set `DATABASE_URL` to the pooler connection string and `DATABASE_SSL=true`.
3. Run `npm run db:migrate` and `npm run seed` against that `DATABASE_URL`. `drizzle.config.ts` reads `DATABASE_SSL` and passes `ssl: { rejectUnauthorized: false }` to Drizzle Kit, so migrations work through the Supabase pooler without embedding `?sslmode=require` in the URL.
4. Migrations are committed under `backend/drizzle/`; run `npm run db:generate` after schema changes and commit the generated SQL.

### Backend (Render)

1. Create a Web Service pointing to `backend/` (or set Root Directory to `backend`).
2. **Build Command:** `npm install --include=dev && npm run build` (Render sets `NODE_ENV=production`, which would otherwise skip the TypeScript/Vite dev dependencies).
3. **Start Command:** `npm run start`
4. **Health Check Path:** `/api/health`
5. Add env vars: `DATABASE_URL`, `DATABASE_SSL=true`, `JWT_SECRET`, `CORS_ORIGIN=https://<your-vercel-domain>.vercel.app`, `COOKIE_SAME_SITE=lax`. Do **not** set `PORT` — Render injects it and the server already binds to `process.env.PORT`.
6. Free-tier cold starts are handled in `apiClient.ts` via a 2.5s slow-request detector that displays a `"server is waking up"` banner.

### Frontend (Vercel)

1. Import the repository into Vercel with Root Directory set to `frontend`.
2. **Build Command:** `npm run build` and **Output Directory:** `dist`.
3. Add reporter rewrite in `frontend/vercel.json` so API calls are same-origin (recommended for cookies):
   ```json
   {
     "rewrites": [
       {
         "source": "/api/(.*)",
         "destination": "https://<your-render-service>.onrender.com/api/$1"
       },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
   With this rewrite, `VITE_API_URL` can stay unset in production: the client calls `/api/*` on the Vercel domain, and the browser treats the session cookie as first-party. Add the Vercel domain to the backend `CORS_ORIGIN` (the rewrite forwards the `Origin` header, which the backend validates).
4. If you prefer calling Render directly instead, set `VITE_API_URL=https://<your-render-service>.onrender.com` and `COOKIE_SAME_SITE=none` on Render. Cross-site cookies are blocked by Safari and increasingly by Chrome, so the proxy setup above is safer.
5. `frontend/vercel.json` also configures SPA rewrites so nested routes resolve to `/index.html`.

## Data Models

- **User:** `id`, `email`, `passwordHash`, `displayName`, `createdAt`
- **Creature:** `id`, `name`, `icon`, `planet`, `diet` (`herbivore | carnivore | omnivore | energy`), `temperament` (`calm | playful | shy | aggressive`), `size` (`S | M | L | XL`), `dangerLevel` (`1-10`), `lifespanYears`, `dailyFoodCost`, `preferredEnvironment` (`forest | desert | ocean | ice | crystal | void`), `description`, `createdAt`
- **Habitat:** `id`, `userId`, `name`, `environment`, `size`, `capacity`, `dailyBudget`, `description`, `createdAt`
- **Adoption:** `id`, `userId`, `creatureId`, `habitatId`, `happiness` (`0-100`), `dailyFeedCost`, `adoptedAt`
- **Favorite:** composite key `(userId, creatureId)`, `createdAt`

## API Documentation

All list endpoints return `{ data: [...], meta: { total, page, pageSize, totalPages } }`. Errors follow `{ message, details? }`.

### Health & Auth

- `GET /api/health` → `{ "status": "ok", "database": "up", "timestamp": "..." }`
- `POST /api/auth/signup` — Body: `{ email, password, confirmPassword?, displayName }` → `201 { user }` and an `httpOnly` `starpaws_token` cookie
- `POST /api/auth/login` — Body: `{ email, password }` → `200 { user }` and an `httpOnly` `starpaws_token` cookie
- `POST /api/auth/logout` → `200 { message }` and clears the session cookie
- `GET /api/auth/me` (session cookie) → `200 { user }` (`401` without a valid cookie)

### Creatures

- `GET /api/creatures` — Query params: `q`, `planet`, `diet`, `temperament`, `size`, `preferredEnvironment` (comma-separated multi-value), `dangerMin`, `dangerMax`, `sortBy` (`name | dangerLevel | lifespanYears | dailyFoodCost`), `order` (`asc | desc`), `page`, `pageSize`.

Example response:

```json
{
  "data": [
    {
      "id": "b6d9f1a4-...",
      "name": "Aurora Badger",
      "icon": "🦡",
      "planet": "Xenara",
      "diet": "omnivore",
      "temperament": "playful",
      "size": "M",
      "dangerLevel": 4,
      "lifespanYears": 28,
      "dailyFoodCost": 18.5,
      "preferredEnvironment": "forest",
      "description": "...",
      "createdAt": "2026-12-01T19:00:00.000Z"
    }
  ],
  "meta": { "total": 180, "page": 1, "pageSize": 12, "totalPages": 15 }
}
```

- `GET /api/creatures/facets` → `{ planets, diets, temperaments, sizes, environments, dangerRange }`
- `GET /api/creatures/:id` → `200 { data: Creature }` (`404` for invalid/missing ID)

### Habitats, Favorites, Adoptions & Dashboard (session cookie required)

- `GET /api/habitats`, `POST /api/habitats`, `GET /api/habitats/:id`, `PUT /api/habitats/:id`, `DELETE /api/habitats/:id`
- `GET /api/favorites`, `POST /api/favorites` (`{ creatureId }`), `DELETE /api/favorites/:creatureId`
- `GET /api/adoptions`, `POST /api/adoptions/preview` (`{ creatureId, habitatId }` → `{ compatible, happiness, dailyFeedCost, conflicts, warnings }`), `POST /api/adoptions`, `DELETE /api/adoptions/:id`
- `GET /api/dashboard` → `{ data: { stats: { totalHabitats, totalAdoptedCreatures, averageHappiness, totalDailyFeedCost, totalDailyBudget, totalFavorites, mostDangerousPet }, breakdowns: { byDiet, byPlanet } } }`

Example auth response (`POST /api/auth/signup` / `POST /api/auth/login`):

```json
{
  "user": {
    "id": "0f3a6c1e-7c2b-4f0e-9b8f-2d4a6e8c1b3a",
    "email": "keeper@starpaws.test",
    "displayName": "Alpha Keeper",
    "createdAt": "2026-12-02T03:36:38.526Z"
  }
}
```

Example habitat (`POST /api/habitats` → `201`, `GET /api/habitats` items include computed stats):

```json
{
  "data": {
    "id": "7f649c97-a521-431a-b2e4-688f1b5c8fa8",
    "userId": "0f3a6c1e-7c2b-4f0e-9b8f-2d4a6e8c1b3a",
    "name": "Integration Dome",
    "environment": "forest",
    "size": "XL",
    "capacity": 5,
    "dailyBudget": 500,
    "description": "Temporary integration habitat",
    "createdAt": "2026-12-02T03:36:39.000Z",
    "occupancy": 1,
    "totalDailyFeedCost": 41.74,
    "averageHappiness": 85,
    "adoptions": [
      {
        "adoptionId": "0ad3b3cc-ada2-4ab3-83d7-caf3c8ed4d84",
        "creatureId": "9123dd82-8ca7-4332-9f64-e1f864c58cbb",
        "happiness": 85,
        "dailyFeedCost": 41.74,
        "adoptedAt": "2026-12-02T03:36:40.000Z",
        "creature": { "id": "9123dd82-8ca7-4332-9f64-e1f864c58cbb", "name": "Astral Badger" }
      }
    ]
  }
}
```

Example adoption preview (`POST /api/adoptions/preview`):

```json
{
  "compatible": true,
  "happiness": 85,
  "dailyFeedCost": 41.74,
  "conflicts": [],
  "warnings": []
}
```

`POST /api/adoptions` returns `201 { data: Adoption, report: CompatibilityReport }`; a second adoption of the same creature returns `409 { "message": "You have already adopted this creature" }`.

Example dashboard (`GET /api/dashboard`):

```json
{
  "data": {
    "stats": {
      "totalHabitats": 1,
      "totalAdoptedCreatures": 1,
      "averageHappiness": 85,
      "totalDailyFeedCost": 41.74,
      "totalDailyBudget": 500,
      "totalFavorites": 1,
      "mostDangerousPet": {
        "adoptionId": "0ad3b3cc-ada2-4ab3-83d7-caf3c8ed4d84",
        "creatureId": "9123dd82-8ca7-4332-9f64-e1f864c58cbb",
        "name": "Astral Badger",
        "icon": "🦡",
        "planet": "Astra",
        "dangerLevel": 5,
        "habitatId": "7f649c97-a521-431a-b2e4-688f1b5c8fa8",
        "habitatName": "Integration Dome"
      }
    },
    "breakdowns": {
      "byDiet": [{ "diet": "omnivore", "count": 1 }],
      "byPlanet": [{ "planet": "Astra", "count": 1 }]
    }
  }
}
```

## Implemented Features

- Custom JWT auth with Zod + Ant Design Form validation (8+ chars, 1 number, 1 special char); the JWT lives only in an `httpOnly` cookie, so frontend code cannot read it
- SQL-only creature search, 6 filters, 4 sort fields, and pagination synced to URL query parameters
- Dual-mode favorites: guest favorites stored in Redux + `localStorage` (`storageService` listener middleware), authenticated favorites persisted in Postgres
- User-scoped Habitats CRUD with server-side repository ownership checks
- Pure compatibility engine (`evaluateAdoptionCompatibility`) unit-tested with Vitest and re-validated transactionally on adoption
- Sanctuary Dashboard with 4+ computed stat cards and clickable diet/planet breakdowns
- PWA manifest, auto-updating service worker, offline route (`/offline`), `OnlineStatus` indicator, and offline mutation guards

## How Stale Responses Are Prevented

1. Every TanStack Query `queryFn` receives `signal` (`AbortSignal`) and forwards it through `apiRequest` (`frontend/src/services/apiClient.ts`) directly into `fetch`. When filters, search terms, or the selected habitat in `AdoptModal` change before an earlier request resolves, TanStack Query aborts the superseded request so an out-of-order response never overwrites newer state.
2. URL search parameters (`useCreatureFilters`) act as the single source of truth alongside a 400 ms debounced search input, ensuring identical filter combinations share the same query key without duplicate requests.
3. Paginated creature browsing uses `placeholderData: keepPreviousData` so page transitions stay smooth without flashing stale empty states.

## Caching and Invalidation

- **TanStack Query (Client Server-State Cache):**
  - Keys are generated via `queryKeys` (`frontend/src/services/queryKeys.ts`):
    - `creatures.list(filters)`, `creatures.detail(id)`, `creatures.facets()`
    - `habitats.list()`, `favorites.list()`, `adoptions.list()`, `dashboard.summary()`
  - Default `staleTime` is `60s` (`5m` for `creatures.facets()`).
  - **Invalidation:**
    - Habitat mutations (`create` / `update` / `delete`) invalidate `habitats.all`, `adoptions.all`, and `dashboard.all`.
    - Adoption mutations (`adopt` / `release`) invalidate `adoptions.all`, `habitats.all`, and `dashboard.all`.
    - Favorite mutations (`add` / `remove`) invalidate `favorites.all` and `dashboard.all`.
    - Logging out removes all user-scoped caches (`habitats`, `favorites`, `adoptions`, `dashboard`).
- **Workbox Service Worker (PWA Offline Cache):**
  - App shell assets (`js`, `css`, `html`, `svg`, `png`, `ico`, `woff2`) are precached on install.
  - `GET /api/creatures*` and `GET /api/creatures/:id` use **NetworkFirst** (`starpaws-creatures-api`, 4s network timeout, max 80 entries, 24h expiration) so fresh data is preferred online while visited lists and creatures remain readable offline.
  - Static images/fonts use **CacheFirst** (`starpaws-static-assets`, 30-day expiration).
