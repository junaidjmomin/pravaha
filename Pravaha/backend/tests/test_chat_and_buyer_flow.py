from __future__ import annotations

from datetime import datetime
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
    def test_closing_unused_session_is_idempotent(self):
        self.create_user("idle-user", "idle-pass", role="team")
        with client_context() as client:
            self.login(client, "idle-user", "idle-pass")
            for _ in range(2):
                response = client.get("/chat/close_session")
                self.assertEqual(response.status_code, 200, response.text)
            self.assertFalse(chat_module.chatbots)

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

            reopened = client.post("/chat/response", params={"query": "Start a new conversation."})
            self.assertEqual(reopened.status_code, 200, reopened.text)
            self.assertEqual(len(chat_module.chatbots), 1)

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

    def test_team_next_best_action_and_tracking(self):
        self.create_user("team-user", "team-pass", role="team", email="team-user@example.com")
        self.create_user("basic-user", "basic-pass", role="user", email="basic-user@example.com")

        proposal_id = f"proposal-{uuid4().hex[:8]}"
        seed_proposal(proposal_id=proposal_id, created_by="admin@example.com", title="Team Follow-up Proposal")
        TEST_APP_DB.proposals_col.update_one(
            {"proposal_id": proposal_id},
            {
                "$set": {
                    "views": 2,
                    "buyer_sessions": [
                        {
                            "session_id": "team-buyer",
                            "buyer_name": "Buyer Team",
                            "buyer_email": "buyer.team@example.com",
                            "started_at": datetime.utcnow(),
                            "last_active": datetime.utcnow(),
                            "messages": [
                                {"role": "user", "content": "Need rollout timing and ROI proof.", "timestamp": datetime.utcnow()}
                            ],
                        }
                    ],
                }
            },
        )
        TEST_APP_DB.save_call_summary(
            call_id="team-call-1",
            phone="+15550003333",
            summary="Prospect raised rollout timing and pricing concerns.",
            transcript="Timeline and ROI proof were discussed.",
            duration=180,
            key_points=["Timeline", "ROI"],
            next_steps=["Send recap"],
            objection_summary={"risk_level": "medium"},
            crm_note="Send a rollout plan.",
        )

        with client_context() as client:
            self.login(client, "team-user", "team-pass")

            recommendation = client.get("/chat/next_best_action")
            self.assertEqual(recommendation.status_code, 200, recommendation.text)
            recommendation_payload = recommendation.json()
            self.assertTrue(recommendation_payload["action"])
            self.assertEqual(recommendation_payload["tracking"]["actions_taken"], 0)

            tracked = client.post(
                "/chat/next_best_action/track",
                json={"event": "opened_workflow", "notes": "Opened from team chat", "metadata": {"surface": "chat"}},
            )
            self.assertEqual(tracked.status_code, 200, tracked.text)
            self.assertGreaterEqual(tracked.json()["tracking"]["actions_taken"], 1)

        with client_context() as client:
            self.login(client, "basic-user", "basic-pass")
            forbidden = client.get("/chat/next_best_action")
            self.assertEqual(forbidden.status_code, 403, forbidden.text)
