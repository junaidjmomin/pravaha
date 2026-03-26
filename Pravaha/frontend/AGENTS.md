# AGENTS.md

## Scope

- This directory is the Next.js frontend.
- Use this file for route, component, styling, and client-side integration work.

## Read First

- App shell and search/nav: `src/components/AppShell.tsx`, `src/components/Sidebar.tsx`
- API helpers and auth session handling: `src/lib/api.ts`, `src/lib/auth-client.ts`
- Global layout and styles: `src/app/layout.tsx`, `src/app/globals.css`
- Dashboard layout: `src/app/dashboard/layout.tsx`

## Route Map

- Landing page: `src/app/page.tsx`
- Pricing: `src/app/pricing/page.tsx`
- Auth pages: `src/app/(auth)/login/page.tsx`, `src/app/(auth)/sign-in/page.tsx`, `src/app/(auth)/sign-up/page.tsx`, `src/app/(auth)/signup/page.tsx`
- Role-based chat (canonical internal surface): `src/app/chat/page.tsx`
- Dashboard home: `src/app/dashboard/page.tsx`
- PDF ingestion: `src/app/dashboard/pdf/page.tsx`
- Proposals admin: `src/app/dashboard/proposals/page.tsx`
- Settings / CRM / automations: `src/app/dashboard/settings/page.tsx`
- Voice calls: `src/app/dashboard/voice/page.tsx`, `src/components/component/voice-call.tsx`
- Email campaigns: `src/app/dashboard/email/page.tsx`, `src/components/component/email.tsx`
- Onboarding flow: `src/app/onboarding/page.tsx`
- Public buyer proposal: `src/app/proposal/[id]/page.tsx`

## Frontend Conventions

- Preserve the existing neo-brutalist visual language:
  - thick black borders
  - offset box shadows
  - loud accent colors
  - non-generic marketing surfaces
- Prefer editing the page plus the closest shared component instead of introducing a new abstraction layer.
- Reuse `src/components/ui/` primitives when they already fit the job.
- For admin pages, follow the existing pattern:
  - client component
  - `axios` or `fetch`
  - `getAuthHeaders()`
  - toast success/error handling
  - redirect 401s to `/sign-in`
- If you add a major dashboard page, update both:
  - `src/components/Sidebar.tsx`
  - `src/components/AppShell.tsx` quick navigation entries

## Integration Notes

- `NEXT_PUBLIC_API_URL` is the authoritative backend base URL.
- Frontend auth relies on the backend httpOnly cookie for protected requests; `src/lib/auth-client.ts` only keeps lightweight UI/session hints in local storage.
- Public proposal pages sanitize backend HTML with DOMPurify and keep lead/session state in local storage.
- Chat, onboarding, proposals, calls, CRM, and automation pages are tightly coupled to backend response shapes. If you change a payload, update the matching backend route in the same task.

## Verification

- Preferred checks:
  - `npm run lint`
  - `npm run build`
- For larger app changes, cross-check `../TESTING.md` so frontend verification lines up with the maintained regression harness.
- If a full build is too heavy for the task, at least smoke-test the edited route and any linked navigation path.
