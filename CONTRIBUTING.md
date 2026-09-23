# Contributing

1. `cp .env.example .env` then `npm ci`.
2. Branch from `main`, keep changes scoped to one domain slice.
3. Follow layers: `core → hooks → ui → layout → features → App`. Features never import each other.
4. Run before pushing: `npm run typecheck && npm run lint && npm run format && npm run test && npm run build`.
5. Add/extend a `*.test.ts` for pure `core/` changes.
6. Keep `ARCHITECTURE.md` numbers in sync when adding modules.
