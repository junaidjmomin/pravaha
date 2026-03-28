"""
HubSpot OAuth diagnostic script.

Run:  python backend/test_hubspot_oauth.py
"""
import os
import sys
import webbrowser
from pathlib import Path

import requests
from dotenv import load_dotenv

# ── Load .env ─────────────────────────────────────────────────────────────────
load_dotenv(Path(__file__).parent / ".env")

CLIENT_ID     = os.getenv("HUBSPOT_CLIENT_ID", "")
CLIENT_SECRET = os.getenv("HUBSPOT_CLIENT_SECRET", "")
REDIRECT_URI  = os.getenv("HUBSPOT_REDIRECT_URI", "")

SCOPES = "crm.objects.contacts.read crm.objects.contacts.write crm.objects.deals.read crm.objects.deals.write"

# ── Step 0: Check config ───────────────────────────────────────────────────────
print("\n=== HubSpot OAuth Diagnostic ===")
print(f"  CLIENT_ID    : {CLIENT_ID}")
print(f"  CLIENT_SECRET: {'*' * len(CLIENT_SECRET) if CLIENT_SECRET else '(missing)'}")
print(f"  REDIRECT_URI : {REDIRECT_URI}")

if not all([CLIENT_ID, CLIENT_SECRET, REDIRECT_URI]):
    print("\n[ERROR] One or more required env vars are missing. Check your .env.")
    sys.exit(1)

# ── Step 1: Build the auth URL ─────────────────────────────────────────────────
auth_url = (
    "https://app.hubspot.com/oauth/authorize"
    f"?client_id={CLIENT_ID}"
    f"&redirect_uri={REDIRECT_URI}"
    f"&scope={SCOPES.replace(' ', '%20')}"
    "&state=test_state"
)

print(f"\n[STEP 1] Authorization URL:\n  {auth_url}\n")

# ── Step 2: Ask user to paste the code ────────────────────────────────────────
print("[STEP 2] Open the URL above in your browser (or press ENTER to open automatically).")
choice = input("         Press ENTER to open, or type 's' to skip: ").strip().lower()
if choice != "s":
    webbrowser.open(auth_url)

print("\n[STEP 2] After you approve, HubSpot will redirect to your REDIRECT_URI.")
print("         The URL will look like:")
print(f"         {REDIRECT_URI}?code=XXXXXX&state=test_state")
print()

code = input("[STEP 3] Paste just the 'code' value from that URL: ").strip()
if not code:
    print("[ERROR] No code provided. Exiting.")
    sys.exit(1)

# ── Step 3: Exchange code for tokens ─────────────────────────────────────────
print("\n[STEP 4] Exchanging code for tokens...")
token_url = "https://api.hubapi.com/oauth/v1/token"
payload = {
    "grant_type":    "authorization_code",
    "client_id":     CLIENT_ID,
    "client_secret": CLIENT_SECRET,
    "redirect_uri":  REDIRECT_URI,
    "code":          code,
}

resp = requests.post(token_url, data=payload)
print(f"  HTTP Status: {resp.status_code}")

if resp.status_code == 200:
    data = resp.json()
    print("\n[SUCCESS] Token exchange worked!")
    print(f"  access_token  : {data.get('access_token', '')[:30]}...")
    print(f"  refresh_token : {data.get('refresh_token', '')[:20]}...")
    print(f"  expires_in    : {data.get('expires_in')} seconds")

    # Verify the token by fetching portal info
    print("\n[STEP 5] Verifying token — fetching portal info...")
    portal_resp = requests.get(
        "https://api.hubapi.com/oauth/v1/access-tokens/" + data["access_token"]
    )
    if portal_resp.status_code == 200:
        portal = portal_resp.json()
        print(f"  Hub ID  : {portal.get('hub_id')}")
        print(f"  Hub name: {portal.get('hub_domain')}")
        print(f"  User    : {portal.get('user')}")
        print("\n[ALL GOOD] HubSpot integration is fully functional.")
    else:
        print(f"[WARN] Portal info failed: {portal_resp.status_code} — {portal_resp.text}")
else:
    print(f"\n[FAILED] Response: {resp.text}")
    print("\n── Likely causes ──────────────────────────────────────────")
    print("1. REDIRECT_URI in .env doesn't match the one registered in HubSpot app settings")
    print(f"   .env value  : {REDIRECT_URI}")
    print("   Check: developers.hubspot.com → your app → Auth → Redirect URLs")
    print("2. The code expired  (codes are single-use, valid ~10 minutes)")
    print("3. CLIENT_SECRET is wrong or has been regenerated")
    print("──────────────────────────────────────────────────────────")
