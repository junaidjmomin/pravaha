---
name: add-ui-page
description: Use for adding or reshaping a Pravaha Next.js page, route segment, dashboard surface, or buyer-facing UI while preserving the repo's current visual language and integration patterns.
---

# Add UI Page

Build new frontend surfaces by matching the existing structure and aesthetics first. Pravaha does not want generic dashboards or default-component sprawl.

## Workflow

1. Pick the correct route family

- Public marketing: `Pravaha/frontend/src/app/page.tsx`, `Pravaha/frontend/src/app/pricing/page.tsx`
- Auth: `Pravaha/frontend/src/app/(auth)/...`
- Dashboard/admin: `Pravaha/frontend/src/app/dashboard/...`
- Public proposal/buyer flow: `Pravaha/frontend/src/app/proposal/[id]/page.tsx`
- Onboarding: `Pravaha/frontend/src/app/onboarding/page.tsx`

2. Read the surrounding shell before coding

- Global layout: `Pravaha/frontend/src/app/layout.tsx`
- Dashboard layout: `Pravaha/frontend/src/app/dashboard/layout.tsx`
- Shell and global search: `Pravaha/frontend/src/components/AppShell.tsx`
- Sidebar navigation: `Pravaha/frontend/src/components/Sidebar.tsx`

3. Reuse the existing integration pattern

- API base URL and auth headers: `Pravaha/frontend/src/lib/api.ts`
- Auth session storage and post-login routing: `Pravaha/frontend/src/lib/auth-client.ts`
- Shared UI primitives: `Pravaha/frontend/src/components/ui/`

4. Match the house style

- Keep the bold neo-brutalist direction:
  - strong borders
  - offset shadows
  - loud accent blocks
  - deliberate visual hierarchy
- Avoid bland white cards on default grids unless the neighboring page already uses them.

5. Wire navigation when the page is meant to be reachable

- Update `Pravaha/frontend/src/components/Sidebar.tsx` for dashboard-level destinations.
- Update the `QUICK_NAV` list in `Pravaha/frontend/src/components/AppShell.tsx` so search can find the route.

6. Keep client behavior consistent

- For authenticated pages, redirect 401s to `/sign-in`.
- Use toast feedback for async actions.
- When changing a request or response shape, patch the paired backend endpoint in the same task.

## Verification

- Run `npm run lint` when possible.
- Run `npm run build` for route-heavy or layout-heavy changes.
- Check desktop and mobile behavior; the sidebar has both desktop and mobile navigation paths.

## Good Starting Files

- Dashboard home: `Pravaha/frontend/src/app/dashboard/page.tsx`
- Settings: `Pravaha/frontend/src/app/dashboard/settings/page.tsx`
- Proposals: `Pravaha/frontend/src/app/dashboard/proposals/page.tsx`
- Voice: `Pravaha/frontend/src/components/component/voice-call.tsx`
- Email: `Pravaha/frontend/src/components/component/email.tsx`
- Onboarding: `Pravaha/frontend/src/app/onboarding/page.tsx`
