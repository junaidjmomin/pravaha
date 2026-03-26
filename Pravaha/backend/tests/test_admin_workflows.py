from __future__ import annotations

from datetime import datetime, timedelta
from uuid import uuid4

from backend.tests.support import (
    IntegrationTestCase,
    TEST_APP_DB,
    TEST_LEGACY_DB,
    client_context,
    seed_admin_session_data,
    seed_proposal,
)


class AdminWorkflowsTestCase(IntegrationTestCase):
    def setUp(self) -> None:
        super().setUp()
        self.create_user("admin-user", "admin-pass", role="admin", email="admin@example.com")
        seed_admin_session_data()

    def test_admin_analytics_and_onboarding_routes(self):
        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")

            analytics = client.get("/admin/analytics")
            self.assertEqual(analytics.status_code, 200, analytics.text)
            payload = analytics.json()
            self.assertIn("analytics", payload)
            self.assertIn("averagePos", payload)
            self.assertIn("proposalEngagement", payload)

            save_step = client.post(
                "/admin/onboarding/step",
                json={
                    "step": "share_proposal",
                    "data": {
                        "company_name": "Pravaha Test",
                        "industry": "SaaS",
                    },
                },
            )
            self.assertEqual(save_step.status_code, 200, save_step.text)

            onboarding = client.get("/admin/onboarding")
            self.assertEqual(onboarding.status_code, 200, onboarding.text)
            onboarding_payload = onboarding.json()
            self.assertIn("share_proposal", onboarding_payload["completed_steps"])
            self.assertEqual(onboarding_payload["company_name"], "Pravaha Test")
            self.assertIn("completed_at", onboarding_payload)

    def test_proposal_engagement_revision_and_search_routes(self):
        proposal_id = f"proposal-{uuid4().hex[:8]}"
        seed_proposal(
            proposal_id=proposal_id,
            created_by="admin@example.com",
            title="Admin Pricing Proposal",
            html_content="<p>Pricing, onboarding, and implementation details.</p>",
            markdown_content="# Pricing\n\nOnboarding and implementation details.",
        )
        TEST_APP_DB.increment_proposal_view(proposal_id, viewer_session="viewer-1")
        TEST_APP_DB.add_buyer_message(
            proposal_id=proposal_id,
            session_id="buyer-session",
            buyer_name="Interested Buyer",
            buyer_email="lead@example.com",
            role="user",
            content="What does onboarding look like and how does pricing work?",
        )
        TEST_APP_DB.add_buyer_message(
            proposal_id=proposal_id,
            session_id="buyer-session",
            buyer_name="Interested Buyer",
            buyer_email="lead@example.com",
            role="assistant",
            content="We support fast onboarding and clear pricing.",
        )
        TEST_APP_DB.save_call_summary(
            call_id="call-search-1",
            phone="+15550001111",
            summary="The buyer asked for pricing clarity and integration details.",
            transcript="Pricing, onboarding, and CRM integration were discussed.",
            duration=240,
            key_points=["Pricing"],
            next_steps=["Follow up"],
            objection_summary={"risk_level": "medium"},
            crm_note="Follow up with pricing overview.",
        )

        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")

            proposals = client.get("/admin/proposals")
            self.assertEqual(proposals.status_code, 200, proposals.text)
            self.assertTrue(any(item["proposal_id"] == proposal_id for item in proposals.json()))

            engagement = client.get(f"/admin/proposals/{proposal_id}/engagement")
            self.assertEqual(engagement.status_code, 200, engagement.text)
            engagement_payload = engagement.json()
            self.assertEqual(engagement_payload["views"], 1)
            self.assertEqual(engagement_payload["buyer_question_count"], 1)

            generated = client.post(
                f"/admin/proposals/{proposal_id}/revision-suggestions/generate",
                json={"force": True},
            )
            self.assertEqual(generated.status_code, 200, generated.text)
            generated_payload = generated.json()
            self.assertGreaterEqual(generated_payload["count"], 1)
            suggestion_id = generated_payload["revision_suggestions"][0]["suggestion_id"]

            applied = client.post(
                f"/admin/proposals/{proposal_id}/revision-suggestions/{suggestion_id}/apply"
            )
            self.assertEqual(applied.status_code, 200, applied.text)

            regenerated = client.post(
                f"/admin/proposals/{proposal_id}/regenerate-section",
                json={"section_name": "pricing"},
            )
            self.assertEqual(regenerated.status_code, 200, regenerated.text)
            self.assertIn("pricing", regenerated.json()["section_name"])

            search = client.get("/admin/search", params={"q": "pricing", "types": "proposals,calls,leads"})
            self.assertEqual(search.status_code, 200, search.text)
            result_types = {item["type"] for item in search.json()["results"]}
            self.assertTrue({"proposal", "call", "lead"}.issubset(result_types))

    def test_call_insights_intelligence_and_automation_routes(self):
        proposal_id = f"proposal-{uuid4().hex[:8]}"
        seed_proposal(proposal_id=proposal_id, created_by="admin@example.com", title="Buyer Signal Proposal")
        now = datetime.utcnow()
        TEST_APP_DB.proposals_col.update_one(
            {"proposal_id": proposal_id},
            {
                "$set": {
                    "views": 4,
                    "buyer_sessions": [
                        {
                            "session_id": "lead-session",
                            "buyer_name": "Lead One",
                            "buyer_email": "lead.one@example.com",
                            "started_at": now - timedelta(hours=1),
                            "last_active": now,
                            "messages": [
                                {"role": "user", "content": "Need ROI proof and timeline.", "timestamp": now}
                            ],
                        }
                    ],
                }
            },
        )
        TEST_APP_DB.save_call_summary(
            call_id="call-insight-1",
            phone="+15550002222",
            summary="Pricing objection surfaced with strong ROI interest.",
            transcript="The buyer asked about price, ROI, and implementation timeline.",
            duration=300,
            key_points=["ROI interest"],
            next_steps=["Send ROI note"],
            objection_summary={
                "risk_level": "high",
                "objections": [{"label": "pricing", "type": "pricing"}],
                "buying_signals": [{"label": "roi", "type": "roi"}],
            },
            crm_note="ROI follow-up required.",
        )
        TEST_APP_DB.save_email_campaign(
            subject="ROI follow-up",
            body="ROI and onboarding recap",
            recipients=["lead.one@example.com"],
            sent_count=1,
            failed_count=0,
            results=[{"recipient": "lead.one@example.com", "status": "sent"}],
            sent_by="admin@example.com",
        )
        TEST_APP_DB.log_sync_event(
            event="proposal_generated",
            provider="hubspot",
            entity_id=proposal_id,
            status="success",
            data={"proposal_id": proposal_id},
        )

        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")

            call_insights = client.get("/admin/call_insights")
            self.assertEqual(call_insights.status_code, 200, call_insights.text)
            self.assertEqual(call_insights.json()["total_calls"], 1)

            email_insights = client.get("/admin/intelligence/email_insights")
            self.assertEqual(email_insights.status_code, 200, email_insights.text)
            self.assertEqual(email_insights.json()["total_campaigns"], 1)

            next_best = client.get("/admin/intelligence/next_best_action")
            self.assertEqual(next_best.status_code, 200, next_best.text)
            self.assertTrue(next_best.json()["action"])

            daily_brief = client.get("/admin/intelligence/daily_brief")
            self.assertEqual(daily_brief.status_code, 200, daily_brief.text)
            brief_payload = daily_brief.json()
            self.assertTrue(brief_payload["summary"])
            self.assertIn("share_text", brief_payload)

            exported = client.get("/admin/intelligence/daily_brief/export")
            self.assertEqual(exported.status_code, 200, exported.text)
            self.assertIn("Pravaha Manager Daily Brief", exported.text)

            created = client.post(
                "/admin/automations",
                json={
                    "name": "Route Daily Brief",
                    "type": "manager_daily_brief",
                    "description": "Generate a test daily brief.",
                    "enabled": True,
                    "schedule": {"mode": "interval", "interval_minutes": 60},
                    "config": {"review_required": False, "retry_limit": 2},
                },
            )
            self.assertEqual(created.status_code, 200, created.text)
            automation_id = created.json()["automation_id"]

            listed = client.get("/admin/automations")
            self.assertEqual(listed.status_code, 200, listed.text)
            self.assertTrue(any(item["automation_id"] == automation_id for item in listed.json()))

            toggled = client.post(f"/admin/automations/{automation_id}/toggle", json={"enabled": False})
            self.assertEqual(toggled.status_code, 200, toggled.text)
            self.assertFalse(toggled.json()["enabled"])

            toggled_on = client.post(f"/admin/automations/{automation_id}/toggle", json={"enabled": True})
            self.assertEqual(toggled_on.status_code, 200, toggled_on.text)
            self.assertTrue(toggled_on.json()["enabled"])

            run = client.post(f"/admin/automations/{automation_id}/run", json={"input": {}})
            self.assertEqual(run.status_code, 200, run.text)
            self.assertEqual(run.json()["status"], "success")

            runs = client.get("/admin/automations/runs", params={"automation_id": automation_id})
            self.assertEqual(runs.status_code, 200, runs.text)
            self.assertTrue(runs.json())
