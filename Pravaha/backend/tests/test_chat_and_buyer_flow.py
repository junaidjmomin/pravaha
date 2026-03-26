from __future__ import annotations

from uuid import uuid4

from backend.tests.support import (
    IntegrationTestCase,
    TEST_APP_DB,
    buyer_chat_module,
    chat_module,
    client_context,
    seed_proposal,
)


class ChatAndBuyerFlowTestCase(IntegrationTestCase):
    def test_authenticated_chat_response_and_close_session(self):
        self.create_user("team-user", "team-pass", role="team", email="team-user@example.com")

        with client_context() as client:
            self.login(client, "team-user", "team-pass")

            response = client.post("/chat/response", params={"query": "What is Pravaha? Keep it brief."})
            self.assertEqual(response.status_code, 200, response.text)
            payload = response.json()
            self.assertEqual(payload["role"], "team")
            self.assertTrue(payload["response"])

            endpoints = list(TEST_APP_DB.endpoints.find({"endpoint": "/chat/response"}, {"_id": 0}))
            self.assertTrue(endpoints)

            closed = client.get("/chat/close_session")
            self.assertEqual(closed.status_code, 200, closed.text)
            self.assertEqual(closed.json()["message"], "Session closed")
            self.assertFalse(chat_module.chatbots)

    def test_public_proposal_view_and_buyer_chat_round_trip(self):
        proposal_id = f"proposal-{uuid4().hex[:8]}"
        seed_proposal(
            proposal_id=proposal_id,
            created_by="admin@example.com",
            title="Integration Proposal",
            html_content="<h1>Integration Proposal</h1>",
            markdown_content="# Integration Proposal",
        )

        with client_context() as client:
            proposal = client.get(f"/proposal/{proposal_id}")
            self.assertEqual(proposal.status_code, 200, proposal.text)
            self.assertIn("Integration Proposal", proposal.json()["html_content"])
            self.assertEqual(proposal.json()["title"], "Integration Proposal")
            self.assertEqual(proposal.json()["brand"]["company_name"], "Pravaha")

            view = client.post(
                f"/proposal/{proposal_id}/view",
                json={"viewer_session": "viewer-session", "referrer": "https://buyer.example.com/proposal"},
            )
            self.assertEqual(view.status_code, 200, view.text)

            session_id = f"buyer-{uuid4().hex[:8]}"
            chat = client.post(
                f"/proposal/{proposal_id}/chat",
                json={
                    "buyer_name": "Buyer Example",
                    "buyer_email": "buyer@example.com",
                    "message": "Can you explain the pricing and onboarding?",
                    "session_id": session_id,
                },
            )
            self.assertEqual(chat.status_code, 200, chat.text)
            chat_payload = chat.json()
            self.assertEqual(chat_payload["session_id"], session_id)
            self.assertTrue(chat_payload["response"])

        proposal_doc = TEST_APP_DB.get_proposal_by_id(proposal_id)
        self.assertIsNotNone(proposal_doc)
        self.assertEqual(proposal_doc["views"], 1)
        self.assertEqual(proposal_doc["view_log"][0]["viewer_session"], "viewer-session")
        self.assertEqual(proposal_doc["view_log"][0]["referrer"], "https://buyer.example.com/proposal")
        self.assertTrue(proposal_doc["view_log"][0]["viewer_ip"])
        self.assertEqual(len(proposal_doc["buyer_sessions"]), 1)
        self.assertEqual(len(proposal_doc["buyer_sessions"][0]["messages"]), 2)
        self.assertTrue(proposal_doc.get("latest_buyer_activity"))
        self.assertTrue(buyer_chat_module.buyer_bots)
