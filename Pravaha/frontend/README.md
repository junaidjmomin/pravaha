# Pravaha Frontend

Next.js and TypeScript interface for the Pravaha sales workspace.

See the [project README](../../README.md) for the product overview and startup instructions, and [configuration guide](../../docs/setup.md) for environment variables.

## Commands

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The frontend defaults to `http://localhost:8000` for the backend. Configure `NEXT_PUBLIC_API_URL` in `.env.local` to change it.

The landing, pricing and sign-in pages render without the API. Authenticated workflows require FastAPI, MongoDB and the providers used by that workflow.
