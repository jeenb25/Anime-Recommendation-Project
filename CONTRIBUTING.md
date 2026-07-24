# Contributing

## Development workflow

1. Create a branch from `main`.
2. Keep each pull request focused on one change.
3. Run `npm run typecheck` and `npm run build` before opening a pull request.
4. Describe any database schema changes and include a Prisma migration.
5. Never commit `.env` files, credentials, or access tokens.

## Commit style

Use short, action-oriented messages, for example:

```text
feat: add friend similarity endpoint
fix: exclude rated titles from daily picks
```
