# AniLens

AniLens is a starter full-stack project for anime discovery, ratings, watchlists, taste analysis, and explainable recommendations.

The starter deliberately focuses on **how the recommendation system works**, rather than being only a catalog website. It uses a content-based scoring model that combines a user's highly rated genres with AniList popularity data and returns a human-readable recommendation reason.

## Included

- React + TypeScript + Vite frontend
- Tailwind CSS styling
- Express + TypeScript API
- PostgreSQL + Prisma data model
- AniList GraphQL search and trending data
- Ratings and watchlist endpoints
- Genre taste profile
- Explainable daily recommendations
- In-memory AniList response cache
- Docker Compose for local PostgreSQL
- GitHub Actions build and typecheck workflow
- Demo user and seed data

Authentication and the full friend system are intentionally left as clear next milestones. The database already includes a friendship model, while the current UI uses `demo-user` so the recommendation loop can be tested immediately.

## Architecture

```text
Browser (React/Vite)
        |
        v
Express REST API ----> AniList GraphQL API
        |
        v
Prisma ORM ----> PostgreSQL
```

## Quick start

### 1. Requirements

- Node.js 22.12 or newer
- Docker Desktop, or another PostgreSQL installation

### 2. Install packages

```bash
npm install
```

### 3. Configure the environment

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Prisma and the API read `apps/api/.env`; Vite reads `apps/web/.env`.

### 4. Start PostgreSQL

```bash
docker compose up -d db
```

### 5. Create the database and demo data

When Prisma asks for a migration name, enter `init`.

```bash
npm run db:migrate
npm run db:seed
```

### 6. Run the app

Terminal 1:

```bash
npm run dev:api
```

Terminal 2:

```bash
npm run dev:web
```

Open `http://localhost:5173`.

## Recommendation model

For each user, the API:

1. Reads anime ratings from PostgreSQL.
2. Gives extra weight to genres from highly rated titles.
3. Fetches trending candidates from AniList.
4. Excludes titles the user has already rated.
5. Scores each candidate using:

```text
recommendation score = 70% genre affinity + 30% AniList score
```

6. Returns an explanation such as:

> Recommended because it matches your strongest genres: Action and Sci-Fi.

The code is intentionally small enough to understand and improve. Good next experiments include collaborative filtering, episode completion signals, negative preferences, seasonal themes, and friend similarity.

## Repository structure

```text
.
├── apps
│   ├── api
│   │   ├── prisma
│   │   └── src
│   └── web
│       └── src
├── docs
├── .github/workflows
└── docker-compose.yml
```

## Useful commands

```bash
npm run typecheck
npm run build
npm run db:studio
```

## Suggested next issues

1. Add email/password or OAuth authentication.
2. Build friend request and shared-taste endpoints.
3. Add pagination and persistent API caching.
4. Add unit tests for recommendation scoring.
5. Deploy the frontend to Vercel and the API/database to Railway, Render, or another provider.

## API overview

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/anime/search?q=...` | Search AniList |
| `GET` | `/api/users/:userId/recommendations` | Taste profile and recommendations |
| `POST` | `/api/ratings` | Create or update a rating |
| `POST` | `/api/watchlist` | Add or update a watchlist item |

## License

MIT
