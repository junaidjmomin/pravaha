# AGENTS.md

## Workspace Shape

- This workspace has two layers:
  - root-level research, architecture, and planning docs
  - the runnable product inside `Pravaha/`
- For almost any implementation task, start with `Pravaha/AGENTS.md`.

## What Lives At Root

- `Pravaha/`: the actual Next.js + FastAPI application
- `INDEX.md`, `architecture.md`, `domain.md`, `market.md`, `IMPLEMENTATION_PLAN.md`, `plan2.md`: strategy and reference docs
- `.github/agents/`: legacy research and branding prompts, not runtime entrypoints
- `.agents/skills/`: repo-local Codex skills

## Default Search Discipline

- Do not scan generated or vendor folders unless the task explicitly targets them:
  - `Pravaha/frontend/node_modules/`
  - `Pravaha/frontend/.next/`
  - `Pravaha/backend/.venv/`
  - `Pravaha/backend/__pycache__/`
  - `.git/`
- Prefer the nearest `AGENTS.md` plus targeted file reads before broad search.
- This Windows environment may block `rg`; if that happens, fall back to PowerShell `Get-ChildItem` and `Select-String`.

## Where To Start

- Product code: `Pravaha/AGENTS.md`
- Frontend work: `Pravaha/frontend/AGENTS.md`
- Backend work: `Pravaha/backend/AGENTS.md`
- Root product docs: `INDEX.md`, `architecture.md`, `domain.md`, `market.md`

## Repo Skills

- Repo-local Codex skills live in `.agents/skills/`.
- Use these before inventing a new workflow:
  - `debug-api`
  - `add-ui-page`
  - `trace-call-flow`

## Notes

- The outer docs and the `Pravaha/` docs overlap. If they disagree with code, trust the source files plus the nearest `AGENTS.md`.
- The active application code is under `Pravaha/`, not at the repo root.
