# Architecture notes

## Current design

The repository uses a small monorepo with separate frontend and backend workspaces.

- The frontend owns presentation and calls the REST API.
- The API owns validation, business logic, recommendation scoring, and database access.
- AniList is treated as the external source for searchable anime metadata.
- PostgreSQL stores user-generated data and a local snapshot of anime metadata used by ratings and watchlists.

## Why cache AniList responses?

Search and trending responses are cached in memory for five minutes. This reduces repeated external requests and makes the interface feel faster. For production, replace the local cache with Redis or another shared cache so multiple API instances see the same entries.

## Scaling path

For a much larger user base:

1. Move external API caching to Redis.
2. Run recommendation calculations asynchronously when ratings change.
3. Store precomputed user genre vectors and candidate scores.
4. Add database indexes based on observed query plans.
5. Use cursor pagination for large watchlists and social graphs.
6. Add rate limiting, structured logs, tracing, and background workers.
