#!/usr/bin/env python3
"""Smoke test auth and protected routes without mutating repo data.

Optional environment variables:
- SMOKE_USERNAME / SMOKE_PASSWORD: authenticate and verify /me, /chat/response, /logout
"""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi.testclient import TestClient


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
load_dotenv(BACKEND / ".env")

sys.path.insert(0, str(BACKEND))

from main import app  # noqa: E402


def fail(message: str) -> None:
    raise SystemExit(message)


def expect_status(name: str, response, expected: int) -> None:
    if response.status_code != expected:
        fail(f"{name}: expected {expected}, got {response.status_code} -> {response.text}")


def expect_json_field(name: str, payload: dict[str, Any], field: str) -> Any:
    if field not in payload:
        fail(f"{name}: missing field '{field}' in {payload}")
    return payload[field]


def main() -> None:
    client = TestClient(app)

    health = client.get("/")
    expect_status("GET /", health, 200)

    unauthorized_me = client.get("/me")
    expect_status("GET /me without auth", unauthorized_me, 401)

    unauthorized_chat = client.post("/chat/response", params={"query": "hello"})
    expect_status("POST /chat/response without auth", unauthorized_chat, 401)

    unauthorized_admin = client.get("/admin/analytics")
    expect_status("GET /admin/analytics without auth", unauthorized_admin, 401)

    candidates = []
    username = os.getenv("SMOKE_USERNAME")
    password = os.getenv("SMOKE_PASSWORD")
    if username and password:
        candidates.append((username, password))
    else:
        candidates.extend([("admin", "admin"), ("team", "team"), ("user", "user")])

    token = None
    role = None
    used_username = None
    for candidate_username, candidate_password in candidates:
        response = client.post(
            "/token",
            data={"username": candidate_username, "password": candidate_password},
            headers={"Accept": "application/json", "Content-Type": "application/x-www-form-urlencoded"},
        )
        if response.status_code == 200:
            token = response
            token_payload = token.json()
            role = expect_json_field("POST /token", token_payload, "role")
            used_username = candidate_username
            break

    if token is None or role is None or used_username is None:
        print("Smoke run completed with unauthenticated checks only.")
        return

    me = client.get("/me")
    expect_status("GET /me with auth", me, 200)
    me_payload = me.json()
    if me_payload.get("role") != role:
        fail(f"GET /me: expected role {role}, got {me_payload.get('role')}")

    chat = client.post("/chat/response", params={"query": "What is our product?"})
    expect_status("POST /chat/response with auth", chat, 200)
    chat_payload = chat.json()
    expect_json_field("POST /chat/response", chat_payload, "response")

    admin_analytics = client.get("/admin/analytics")
    expected_admin_status = 200 if role == "admin" else 401
    expect_status("GET /admin/analytics after login", admin_analytics, expected_admin_status)

    logout = client.post("/logout")
    expect_status("POST /logout", logout, 200)

    post_logout_me = client.get("/me")
    expect_status("GET /me after logout", post_logout_me, 401)

    print(f"Smoke run completed successfully for {used_username!r} (role={role!r}).")


if __name__ == "__main__":
    main()
