# Pravaha Frontend

Next.js frontend for the Pravaha sales platform.

## Local Setup

1. Install dependencies.

```bash
npm install
```

2. Create your local env file.

```bash
copy .env.local.example .env.local
```

3. Start the local backend first in `Pravaha/backend`.

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements_fixed.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

4. Start the frontend.

```bash
npm run dev
```

5. Open the app.

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:8000](http://localhost:8000)
- Backend docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Environment

Set `NEXT_PUBLIC_API_URL=http://localhost:8000` in `.env.local` for local development.
Use `NEXT_PUBLIC_APP_URL=http://localhost:3000` so generated links point back to the local app.
Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` only if you want the signup page to use Clerk email verification before creating the local backend user.

## Notes

- The frontend talks to the backend through `NEXT_PUBLIC_API_URL`.
- The local sign-in flow uses the backend JWT endpoint at `/token`.
- The signup page uses the backend `/register` flow by default and switches to Clerk-backed signup when the Clerk publishable key is configured.
- The backend CORS config should allow `http://localhost:3000` during local development.
- Use the local URLs above unless you intentionally override them for deployment.
