import sys
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
load_dotenv(BACKEND / ".env")
sys.path.insert(0, str(BACKEND))

from utils.database import Database  # noqa: E402


class DatabaseCallsTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        suffix = uuid4().hex[:8]
        cls.legacy_db_name = f"pravaha_test_legacy_{suffix}"
        cls.app_db_name = f"pravaha_test_app_{suffix}"
        cls.legacy_db = Database(cls.legacy_db_name)
        cls.app_db = Database(cls.app_db_name)

    @classmethod
    def tearDownClass(cls):
        cls.legacy_db.client.drop_database(cls.legacy_db_name)
        cls.app_db.client.drop_database(cls.app_db_name)

    def test_legacy_user_calls_round_trip(self):
        username = f"user_{uuid4().hex[:6]}"
        self.legacy_db.create_user(
            username=username,
            email=f"{username}@example.com",
            hashed_password="hashed-password",
            role="team",
        )

        user = self.legacy_db.get_user_by_username(username)
        self.assertIsNotNone(user)
        self.assertEqual(user["username"], username)
        self.assertEqual(user["role"], "team")

        self.assertIsNone(self.app_db.get_user_by_username(username))

    def test_proposal_engagement_calls_round_trip(self):
        proposal_id = f"proposal-{uuid4().hex[:8]}"
        session_id = f"session-{uuid4().hex[:8]}"

        saved_id = self.app_db.save_proposal_with_id(
            html_content="<p>Hello</p>",
            markdown_content="# Hello",
            created_by="rep-1",
            documents_used=["pricing.pdf"],
            proposal_id=proposal_id,
            title="Smoke Proposal",
            metadata={"source": "test"},
        )
        self.assertEqual(saved_id, proposal_id)

        self.app_db.increment_proposal_view(
            proposal_id=proposal_id,
            viewer_session="viewer-1",
            viewer_ip="127.0.0.1",
            referrer="test-suite",
        )
        self.app_db.add_buyer_message(
            proposal_id=proposal_id,
            session_id=session_id,
            buyer_name="Buyer One",
            buyer_email="buyer@example.com",
            role="user",
            content="What is the pricing model?",
        )
        self.app_db.add_buyer_message(
            proposal_id=proposal_id,
            session_id=session_id,
            buyer_name="Buyer One",
            buyer_email="buyer@example.com",
            role="assistant",
            content="We price by seats and usage.",
        )

        proposal = self.app_db.get_proposal_by_id(proposal_id, include_html=False)
        self.assertIsNotNone(proposal)
        self.assertEqual(proposal["views"], 1)

        engagement = self.app_db.get_proposal_engagement(proposal_id)
        self.assertIsNotNone(engagement)
        self.assertEqual(engagement["views"], 1)
        self.assertEqual(engagement["unique_buyers"], 1)
        self.assertEqual(engagement["buyer_question_count"], 1)
        self.assertEqual(engagement["buyer_message_count"], 2)

        questions = self.app_db.get_proposal_buyer_questions(proposal_id)
        self.assertEqual(len(questions), 1)
        self.assertEqual(questions[0]["content"], "What is the pricing model?")

    def test_call_crm_and_onboarding_calls_round_trip(self):
        call_id = f"call-{uuid4().hex[:8]}"
        user_id = f"user-{uuid4().hex[:8]}"

        self.app_db.append_live_transcript_chunk(call_id, "customer", "Budget is still a concern for us.")
        self.app_db.append_live_transcript_chunk(call_id, "customer", "Budget is still a concern for us.")
        self.app_db.append_live_transcript_chunk(call_id, "assistant", "We can break down ROI and rollout timing.")

        self.app_db.save_call_summary(
            call_id=call_id,
            phone="+15550001111",
            summary="Buyer asked about budget and next steps.",
            transcript="We discussed pricing and a follow-up demo.",
            duration=180,
            key_points=["Pricing discussed"],
            next_steps=["Schedule demo"],
            objection_summary={
                "risk_level": "medium",
                "objections": [{"label": "Pricing or budget", "type": "pricing"}],
                "buying_signals": [{"label": "Next step requested", "type": "next_step"}],
            },
            crm_note="Budget objection noted.",
            metadata={"source": "test"},
        )

        call = self.app_db.get_call_by_id(call_id)
        self.assertIsNotNone(call)
        self.assertEqual(call["phone_number"], "+15550001111")
        self.assertEqual(len(call["live_transcript"]), 2)
        self.assertEqual(call["live_transcript"][0]["text"], "Budget is still a concern for us.")

        insight_summary = self.app_db.get_call_insight_summary(limit=5)
        self.assertEqual(insight_summary["total_calls"], 1)
        self.assertEqual(insight_summary["risk_breakdown"]["medium"], 1)
        self.assertEqual(insight_summary["top_objections"][0]["label"], "Pricing or budget")

        expires_at = datetime.utcnow() + timedelta(hours=1)
        self.app_db.save_crm_tokens(
            user_id=user_id,
            provider="hubspot",
            access_token="access",
            refresh_token="refresh",
            expires_at=expires_at,
            portal_id="portal-1",
        )
        tokens = self.app_db.get_crm_tokens(user_id, "hubspot")
        self.assertIsNotNone(tokens)
        self.assertEqual(tokens["portal_id"], "portal-1")
        self.assertTrue(tokens["sync_preferences"]["bulk_email"])

        updated_preferences = self.app_db.update_crm_sync_preferences(
            user_id,
            "hubspot",
            {
                "proposal_generated": False,
                "buyer_engagement": True,
                "call_summary": True,
                "bulk_email": False,
            },
        )
        self.assertFalse(updated_preferences["proposal_generated"])
        self.assertFalse(updated_preferences["bulk_email"])
        self.assertTrue(self.app_db.get_crm_tokens(user_id, "hubspot")["sync_preferences"]["buyer_engagement"])

        self.app_db.log_sync_event(
            event="proposal_generated",
            provider="hubspot",
            entity_id="proposal-1",
            status="success",
            data={"proposal_id": "proposal-1"},
        )
        sync_log = self.app_db.get_sync_log(limit=5)
        self.assertEqual(len(sync_log), 1)
        self.assertEqual(sync_log[0]["event"], "proposal_generated")

        self.app_db.upsert_onboarding(
            user_id,
            {
                "company_name": "Pravaha Test Co",
                "company_description": "Test description",
                "industry": "SaaS",
            },
        )
        self.app_db.complete_onboarding_step(user_id, "share_proposal")
        onboarding = self.app_db.get_onboarding(user_id)
        self.assertIsNotNone(onboarding)
        self.assertIn("share_proposal", onboarding["completed_steps"])
        self.assertEqual(onboarding["company_name"], "Pravaha Test Co")
        self.assertIn("completed_at", onboarding)

    def test_next_best_action_and_followup_tracking_calls_round_trip(self):
        rep_id = f"rep-{uuid4().hex[:8]}"
        proposal_id = f"proposal-{uuid4().hex[:8]}"

        self.app_db.save_next_best_action(
            rep_id=rep_id,
            action={
                "action": "Send rollout note",
                "why": "Buyer is asking for timeline clarity.",
                "urgency": "high",
            },
            source="intelligence",
        )
        self.app_db.track_next_best_action_event(rep_id, "opened_workflow", notes="Opened proposals board")
        tracked = self.app_db.get_next_best_action(rep_id)
        self.assertIsNotNone(tracked)
        self.assertEqual(len(tracked["events"]), 1)
        self.assertEqual(tracked["events"][0]["event"], "opened_workflow")

        self.app_db.save_proposal_with_id(
            html_content="<p>Follow-up proposal</p>",
            markdown_content="# Follow-up proposal",
            created_by="rep-1",
            documents_used=["proposal.pdf"],
            proposal_id=proposal_id,
            title="Follow-up Proposal",
        )
        self.app_db.mark_followup_sent(
            proposal_id,
            recipients=["buyer@example.com"],
            subject="Still have questions?",
            top_topic="timeline",
        )
        proposal = self.app_db.get_proposal_by_id(proposal_id)
        self.assertTrue(proposal["followup_sent"])
        self.assertEqual(proposal["last_followup"]["subject"], "Still have questions?")
        self.assertEqual(proposal["last_followup"]["top_topic"], "timeline")


if __name__ == "__main__":
    unittest.main()
