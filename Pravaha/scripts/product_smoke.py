#!/usr/bin/env python3
"""Fast product smoke checks using the real .env and disposable Mongo databases."""

from __future__ import annotations

import sys
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend.tests.support import (
    TEST_APP_DB,
    create_user,
    client_context,
    reset_test_state,
    seed_proposal,
)
from utils.auth import get_password_hash


def fail(message: str) -> None:
    raise SystemExit(message)


def expect_status(name: str, response, expected: int) -> None:
    if response.status_code != expected:
        fail(f"{name}: expected {expected}, got {response.status_code} -> {response.text}")


def main() -> None:
    reset_test_state()
    create_user("smoke-admin", get_password_hash("smoke-admin"), role="admin", email="smoke-admin@example.com")
    create_user("smoke-user", get_password_hash("smoke-user"), role="team", email="smoke-user@example.com")

    proposal_id = f"smoke-proposal-{uuid4().hex[:8]}"
    seed_proposal(
        proposal_id=proposal_id,
        created_by="smoke-admin@example.com",
        title="Smoke Proposal",
        html_content="<h1>Smoke Proposal</h1>",
        markdown_content="# Smoke Proposal",
    )

    with client_context() as client:
        root = client.get("/")
        expect_status("GET /", root, 200)

        me_unauthorized = client.get("/me")
        expect_status("GET /me without auth", me_unauthorized, 401)

        login = client.post(
            "/token",
            data={"username": "smoke-user", "password": "smoke-user"},
            headers={"Accept": "application/json", "Content-Type": "application/x-www-form-urlencoded"},
        )
        expect_status("POST /token", login, 200)

        me = client.get("/me")
        expect_status("GET /me", me, 200)

        chat = client.post("/chat/response", params={"query": "What is Pravaha in one sentence?"})
        expect_status("POST /chat/response", chat, 200)
        if not chat.json().get("response"):
            fail("POST /chat/response returned an empty response payload")

        proposal = client.get(f"/proposal/{proposal_id}")
        expect_status("GET /proposal/{id}", proposal, 200)

        view = client.post(f"/proposal/{proposal_id}/view")
        expect_status("POST /proposal/{id}/view", view, 200)

        buyer_chat = client.post(
            f"/proposal/{proposal_id}/chat",
            json={
                "buyer_name": "Smoke Buyer",
                "buyer_email": "smoke-buyer@example.com",
                "message": "What does onboarding look like?",
                "session_id": f"smoke-session-{uuid4().hex[:6]}",
            },
        )
        expect_status("POST /proposal/{id}/chat", buyer_chat, 200)
        if not buyer_chat.json().get("response"):
            fail("Buyer chat returned an empty response payload")

        logout = client.post("/logout")
        expect_status("POST /logout", logout, 200)

        admin_login = client.post(
            "/token",
            data={"username": "smoke-admin", "password": "smoke-admin"},
            headers={"Accept": "application/json", "Content-Type": "application/x-www-form-urlencoded"},
        )
        expect_status("POST /token (admin)", admin_login, 200)

        insights = client.get("/admin/intelligence/next_best_action")
        expect_status("GET /admin/intelligence/next_best_action", insights, 200)

    proposal_doc = TEST_APP_DB.get_proposal_by_id(proposal_id)
    if not proposal_doc or proposal_doc.get("views") != 1:
        fail("Proposal smoke check did not persist the expected view count")

    print("Product smoke checks completed successfully.")


if __name__ == "__main__":
    main()
