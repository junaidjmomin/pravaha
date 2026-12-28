"""
Tests for all fixes made in this session:
1. Buyer chat — proposal context no longer truncated to 50 chars
2. Buyer chat — first message gets a real LLM answer (no hardcoded greeting bypass)
3. Analytics — reads from APP_DB, not legacy DB
4. Coaching stats — reads from APP_DB, not legacy DB
5. Call context endpoint — returns proposal + company info
"""
from __future__ import annotations

from datetime import datetime
from unittest.mock import patch
from uuid import uuid4

from backend.tests.support import (
    IntegrationTestCase,
    TEST_APP_DB,
    client_context,
    seed_proposal,
)


# ── 1 & 2. Buyer chat context ─────────────────────────────────────────────────

class BuyerChatContextFixTest(IntegrationTestCase):
    """Proposal context must reach the LLM without being silently truncated."""

    def test_buyer_chat_passes_proposal_content_to_llm(self):
        """
        The chatbot.invoke() call must receive the full proposal context —
        previously it was truncated to 50 chars, now it gets up to 3 000.
        """
        proposal_id = f"proposal-{uuid4().hex[:8]}"
        seed_proposal(
            proposal_id=proposal_id,
            title="Laptop Sales Proposal",
            markdown_content="# Laptop Sales Proposal\n\nWe sell high-performance laptops priced from $999.",
        )

        captured_context: list[str] = []

        from backend.tests.support import chatbot_module

        original_invoke = chatbot_module.ChatBot.invoke

        def spy_invoke(self, text, document_data="", proposal_context=None, **kwargs):
            if proposal_context:
                captured_context.append(proposal_context)
            return original_invoke(self, text, document_data=document_data,
                                   proposal_context=proposal_context, **kwargs)

        with client_context() as client:
            with patch.object(chatbot_module.ChatBot, "invoke", spy_invoke):
                resp = client.post(
                    f"/proposal/{proposal_id}/chat",
                    json={
                        "buyer_name": "Test Buyer",
                        "buyer_email": "buyer@test.com",
                        "message": "What is the price?",
                        "session_id": f"s-{uuid4().hex[:8]}",
                    },
                )

        self.assertEqual(resp.status_code, 200, resp.text)
        # Context must have been captured
        self.assertTrue(captured_context, "invoke() was never called with proposal_context")
        ctx = captured_context[0]
        # Must contain proposal title / content — not truncated to 50 chars
        self.assertIn("Laptop", ctx)
        self.assertGreater(len(ctx), 50, "Context was truncated to 50 chars — fix reverted?")

    def test_buyer_chat_first_message_gets_real_answer_not_hardcoded_greeting(self):
        """
        The first buyer message must go through the LLM and return a real answer,
        not the old hardcoded 'Hello again. I'm Pravaha...' greeting bypass.
        """
        proposal_id = f"proposal-{uuid4().hex[:8]}"
        seed_proposal(
            proposal_id=proposal_id,
            title="Cloud CRM Proposal",
            markdown_content="# Cloud CRM\n\nPricing: $50/user/month.",
        )

        with client_context() as client:
            resp = client.post(
                f"/proposal/{proposal_id}/chat",
                json={
                    "buyer_name": "First Buyer",
                    "buyer_email": "first@test.com",
                    "message": "What is the pricing?",
                    "session_id": f"s-{uuid4().hex[:8]}",
                },
            )

        self.assertEqual(resp.status_code, 200, resp.text)
        answer = resp.json()["response"]
        # The old hardcoded greeting started with this exact string
        self.assertNotEqual(
            answer.strip(),
            "Hello again. I'm Pravaha, your product assistant. How can I help you?",
            "First message still returning hardcoded greeting — fix was reverted",
        )
        self.assertTrue(answer.strip(), "Response is empty")


# ── 3. Analytics reads from APP_DB ────────────────────────────────────────────

class AnalyticsDbFixTest(IntegrationTestCase):
    """GET /admin/analytics must count proposals stored in APP_DB, not legacy DB."""

    def _admin_token(self, client):
        self.create_user("admin-ana", "pass123", role="admin", email="admin-ana@example.com")
        return self.login(client, "admin-ana", "pass123")["access_token"]

    def test_analytics_reflects_proposals_in_app_db(self):
        # Seed two proposals in APP_DB
        for i in range(2):
            seed_proposal(
                proposal_id=f"ana-proposal-{i}",
                title=f"Analytics Proposal {i}",
                created_by="admin-ana@example.com",
            )

        with client_context() as client:
            token = self._admin_token(client)
            resp = client.get("/admin/analytics", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        data = resp.json()
        total = data["averagePos"]["avgCount"]
        self.assertGreaterEqual(total, 2, "Analytics returned 0 proposals — still reading legacy DB")

    def test_analytics_zero_when_app_db_empty(self):
        """No proposals seeded → total must be 0 (not stale data from legacy DB)."""
        with client_context() as client:
            self.create_user("admin-empty", "pass123", role="admin", email="admin-empty@example.com")
            token = self.login(client, "admin-empty", "pass123")["access_token"]
            resp = client.get("/admin/analytics", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        total = resp.json()["averagePos"]["avgCount"]
        self.assertEqual(total, 0, f"Expected 0 proposals on empty DB, got {total}")
        self.assertEqual(resp.json()["proposalEngagement"]["avgQuestions"], 0)


# ── 4. Coaching stats reads from APP_DB ───────────────────────────────────────

class CoachingDbFixTest(IntegrationTestCase):
    """GET /admin/coaching/stats must count tips stored in APP_DB."""

    def _admin_token(self, client):
        self.create_user("admin-coach", "pass123", role="admin", email="admin-coach@example.com")
        return self.login(client, "admin-coach", "pass123")["access_token"]

    def test_coaching_stats_reflect_tips_in_app_db(self):
        now = datetime.utcnow()
        # Insert a coaching tip directly in APP_DB
        TEST_APP_DB.db["coaching_tips"].insert_one({
            "tip_id": str(uuid4()),
            "call_id": "test-call-1",
            "type": "objection",
            "subtype": "pricing",
            "detected": "It's too expensive",
            "suggested_response": "Let me walk you through the ROI.",
            "urgency": "high",
            "timestamp": now,
        })

        with client_context() as client:
            token = self._admin_token(client)
            resp = client.get("/admin/coaching/stats", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        stats = resp.json()
        self.assertGreaterEqual(stats["total_tips"], 1,
                                "Coaching stats show 0 tips — still reading legacy DB")
        self.assertGreaterEqual(stats["unique_calls_coached"], 1)

    def test_coaching_stats_zero_on_empty_db(self):
        """No tips seeded → all stats must be 0."""
        with client_context() as client:
            token = self._admin_token(client)
            resp = client.get("/admin/coaching/stats", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        stats = resp.json()
        self.assertEqual(stats["total_tips"], 0,
                         f"Expected 0 tips on empty DB, got {stats['total_tips']}")


# ── 5. Call context endpoint ──────────────────────────────────────────────────

class CallContextEndpointTest(IntegrationTestCase):
    """GET /admin/call_context must return proposal + company context."""

    def _admin_token(self, client):
        self.create_user("admin-call", "pass123", role="admin", email="admin-call@example.com")
        return self.login(client, "admin-call", "pass123")["access_token"]

    def test_call_context_returns_empty_string_when_no_proposals(self):
        with client_context() as client:
            token = self._admin_token(client)
            resp = client.get("/admin/call_context", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        self.assertIn("context", resp.json())
        # Empty DB → empty context (no crash)
        self.assertIsInstance(resp.json()["context"], str)

    def test_call_context_includes_proposal_title_and_content(self):
        seed_proposal(
            proposal_id="call-ctx-proposal",
            title="Laptop Enterprise Deal",
            markdown_content="# Laptops\n\nPricing starts at $999 per unit.",
            created_by="admin-call@example.com",
        )

        with client_context() as client:
            token = self._admin_token(client)
            resp = client.get("/admin/call_context", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        ctx = resp.json()["context"]
        self.assertIn("Laptop Enterprise Deal", ctx, "Proposal title missing from call context")
        self.assertIn("Laptops", ctx, "Proposal content missing from call context")

    def test_call_context_includes_company_info_when_onboarding_set(self):
        TEST_APP_DB.upsert_onboarding("admin", {
            "company_name": "Acme Corp",
            "industry": "Technology",
        })

        with client_context() as client:
            token = self._admin_token(client)
            resp = client.get("/admin/call_context", headers={"Authorization": f"Bearer {token}"})

        self.assertEqual(resp.status_code, 200, resp.text)
        ctx = resp.json()["context"]
        self.assertIn("Acme Corp", ctx, "Company name missing from call context")
