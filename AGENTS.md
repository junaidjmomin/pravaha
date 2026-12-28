# Repository Guidance

Pravaha is a Next.js and FastAPI sales-workflow prototype.

## Working Directories

- Application: `Pravaha/`
- Frontend: `Pravaha/frontend/`
- Backend: `Pravaha/backend/`
- Public documentation: `README.md` and `docs/`

Read the applicable nested `AGENTS.md` before editing application code. Keep public documentation aligned with the actual package manifests and implementation.

## Verification

Frontend: `npm run lint` and `npm run build`.
Backend: see `Pravaha/TESTING.md` and `Pravaha/scripts/run_regression.py`.

Provider-backed tests need configured services. Do not claim checks passed unless they ran.

## Repository Hygiene

Keep populated environment files, uploads, generated proposals, build output and local worktrees out of version control. Internal planning notes do not belong in public product documentation.

Preserve compatibility between the legacy/auth and application databases unless a task explicitly includes migration. Do not describe planned features as implemented.
