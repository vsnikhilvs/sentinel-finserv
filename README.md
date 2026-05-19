# SENTINEL Onboarding — Halcyon Capital Partners

Client onboarding risk assessment prototype (MVP).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Tests

```bash
npm test
npm run test:ci
```

## Switching to API (Phase 1)

Set environment variables:

```env
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=https://api.example.com
```

HTTP adapters are stubs until the backend is implemented. Use `local` (default) for the full prototype.

## Architecture

- **UI → hooks → ports → adapters**
- **domain/** — pure business logic (rules, validation, audit)
- **adapters/local/** — localStorage + CSV seed
- See `SENTINEL-APP-SPEC.md` for full specification.
