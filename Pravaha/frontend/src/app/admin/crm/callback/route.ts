/**
 * HubSpot OAuth callback relay.
 *
 * HubSpot redirects the browser to this Next.js URL after the admin grants
 * access:
 *   https://pravaha-ieee.vercel.app/admin/crm/callback?code=...&state=...
 *
 * This handler immediately relays the request to the FastAPI backend which
 * exchanges the code for tokens and then redirects back to
 * /dashboard/settings?crm=connected.
 */
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state") ?? "";
  const error = searchParams.get("error");

  // HubSpot sends ?error= when the user denies access
  if (error || !code) {
    const frontendUrl =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.redirect(
      `${frontendUrl}/dashboard/settings?crm=denied`
    );
  }

  const backendUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const callbackUrl =
    `${backendUrl}/admin/crm/callback` +
    `?code=${encodeURIComponent(code)}` +
    `&state=${encodeURIComponent(state)}`;

  return NextResponse.redirect(callbackUrl);
}
