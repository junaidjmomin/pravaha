from __future__ import annotations

from datetime import datetime, timedelta
from uuid import uuid4

from backend.tests.support import (
    IntegrationTestCase,
    TEST_APP_DB,
    TEST_LEGACY_DB,
    admin_crm_module,
    admin_sendbulk_module,
    client_context,
    hubspot_module,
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
        TEST_APP_DB.add_buyer_message(
            proposal_id=proposal_id,
            session_id="buyer-session-2",
            buyer_name="Interested Buyer",
            buyer_email="lead@example.com",
            role="user",
            content="What does onboarding look like and how does pricing work?",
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
        TEST_APP_DB.save_followup_config("admin@example.com", enabled=False, delay_hours=48)

        original_send_mails = admin_sendbulk_module.send_mails
        admin_sendbulk_module.send_mails = lambda subject, body, mail_list, sent_by=None: {
            "successful": len(mail_list),
            "failed": 0,
            "results": [{"recipient": email, "status": "sent"} for email in mail_list],
        }

        try:
            with client_context() as client:
                self.login(client, "admin-user", "admin-pass")

                proposals = client.get("/admin/proposals")
                self.assertEqual(proposals.status_code, 200, proposals.text)
                self.assertTrue(any(item["proposal_id"] == proposal_id for item in proposals.json()))

                engagement = client.get(f"/admin/proposals/{proposal_id}/engagement")
                self.assertEqual(engagement.status_code, 200, engagement.text)
                engagement_payload = engagement.json()
                self.assertEqual(engagement_payload["views"], 1)
                self.assertEqual(engagement_payload["buyer_question_count"], 2)
                self.assertTrue(engagement_payload["question_summary"])
                self.assertEqual(engagement_payload["question_summary"][0]["count"], 2)
                self.assertTrue(any(item["event_type"] == "view" for item in engagement_payload["engagement_timeline"]))
                self.assertTrue(any(item["event_type"] == "user_message" for item in engagement_payload["engagement_timeline"]))
                self.assertTrue(engagement_payload["buyer_sessions"][0]["last_question"])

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

                stale_at = datetime.utcnow() - timedelta(hours=72)
                TEST_APP_DB.proposals_col.update_one(
                    {"proposal_id": proposal_id},
                    {
                        "$set": {
                            "buyer_sessions.0.last_active": stale_at,
                            "buyer_sessions.0.started_at": stale_at,
                            "buyer_sessions.1.last_active": stale_at,
                            "buyer_sessions.1.started_at": stale_at,
                            "latest_buyer_activity": stale_at,
                        }
                    },
                )

                triggered = client.post("/admin/proposals/trigger-followups")
                self.assertEqual(triggered.status_code, 200, triggered.text)
                self.assertEqual(triggered.json()["count"], 1)

                interim_engagement = client.get(f"/admin/proposals/{proposal_id}/engagement")
                self.assertEqual(interim_engagement.status_code, 200, interim_engagement.text)
                interim_payload = interim_engagement.json()
                self.assertEqual(interim_payload["followup_outcome"]["status"], "pending")
                self.assertTrue(interim_payload["revision_outcomes"])
                self.assertEqual(interim_payload["revision_outcomes"][0]["status"], "pending")

                TEST_APP_DB.add_buyer_message(
                    proposal_id=proposal_id,
                    session_id="buyer-session",
                    buyer_name="Interested Buyer",
                    buyer_email="lead@example.com",
                    role="user",
                    content="The follow-up helped. Can you send the rollout plan?",
                )

                final_engagement = client.get(f"/admin/proposals/{proposal_id}/engagement")
                self.assertEqual(final_engagement.status_code, 200, final_engagement.text)
                final_payload = final_engagement.json()
                self.assertEqual(final_payload["followup_outcome"]["status"], "buyer_reengaged")
                self.assertGreater(final_payload["followup_outcome"]["event_count"], 0)
                self.assertEqual(final_payload["revision_outcomes"][0]["status"], "engagement_after_revision")
                self.assertGreater(final_payload["revision_outcomes"][0]["event_count"], 0)

                proposal_actions = TEST_APP_DB.get_agent_actions(limit=20, agent="proposal_ops")
                self.assertTrue(any(item["action"] == "revision_suggestion_applied" for item in proposal_actions))
                self.assertTrue(any(item["action"] == "followup_sent" for item in proposal_actions))

                search = client.get("/admin/search", params={"q": "pricing", "types": "proposals,calls,leads"})
                self.assertEqual(search.status_code, 200, search.text)
                result_types = {item["type"] for item in search.json()["results"]}
                self.assertTrue({"proposal", "call", "lead"}.issubset(result_types))
        finally:
            admin_sendbulk_module.send_mails = original_send_mails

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
            next_best_payload = next_best.json()
            self.assertTrue(next_best_payload["action"])
            self.assertEqual(next_best_payload["tracking"]["actions_taken"], 0)

            tracked = client.post(
                "/admin/intelligence/next_best_action/track",
                json={
                    "event": "opened_workflow",
                    "notes": "Opened from dashboard",
                    "metadata": {"source": "dashboard-test"},
                },
            )
            self.assertEqual(tracked.status_code, 200, tracked.text)
            self.assertGreaterEqual(tracked.json()["tracking"]["actions_taken"], 1)

            cached = client.get("/admin/intelligence/next_best_action")
            self.assertEqual(cached.status_code, 200, cached.text)
            self.assertGreaterEqual(cached.json()["tracking"]["actions_taken"], 1)

            daily_brief = client.get("/admin/intelligence/daily_brief")
            self.assertEqual(daily_brief.status_code, 200, daily_brief.text)
            brief_payload = daily_brief.json()
            self.assertTrue(brief_payload["summary"])
            self.assertIn("share_text", brief_payload)

            exported = client.get("/admin/intelligence/daily_brief/export")
            self.assertEqual(exported.status_code, 200, exported.text)
            self.assertIn("Pravaha Manager Daily Brief", exported.text)

            agent_actions = client.get("/admin/intelligence/agent_actions")
            self.assertEqual(agent_actions.status_code, 200, agent_actions.text)
            actions_payload = agent_actions.json()
            self.assertTrue(any(item["action"] == "next_best_action_generated" for item in actions_payload))
            self.assertTrue(any(item["action"] == "next_best_action_opened_workflow" for item in actions_payload))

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

    def test_crm_callback_preferences_and_bulk_email_sync(self):
        class FakeSender:
            def send_bulk_emails(self, email_list, subject, template, delay=0):
                return [{"recipient": email, "status": "sent"} for email in email_list]

        original_exchange_code = admin_crm_module.exchange_code_for_tokens
        original_get_portal_info = admin_crm_module.get_portal_info
        original_build_sender = admin_sendbulk_module._build_email_sender
        original_refresh_access_token = hubspot_module.refresh_access_token
        original_upsert_contact = hubspot_module.upsert_contact
        original_log_activity = hubspot_module.log_activity

        try:
            admin_crm_module.exchange_code_for_tokens = lambda code: {
                "access_token": "initial-access-token",
                "refresh_token": "initial-refresh-token",
                "expires_in": 1800,
            }
            admin_crm_module.get_portal_info = lambda access_token: {"hub_id": "portal-123", "user_id": "fallback@example.com"}

            with client_context() as client:
                self.login(client, "admin-user", "admin-pass")
                callback = client.get(
                    "/admin/crm/callback",
                    params={"code": "oauth-code", "state": "admin@example.com"},
                    follow_redirects=False,
                )
                self.assertIn(callback.status_code, (302, 307), callback.text)

                stored_tokens = TEST_APP_DB.get_crm_tokens("admin@example.com", "hubspot")
                self.assertIsNotNone(stored_tokens)
                self.assertEqual(stored_tokens["portal_id"], "portal-123")
                self.assertEqual(stored_tokens["sync_preferences"]["bulk_email"], True)
                self.assertIn("expires_at", stored_tokens)

            admin_sendbulk_module._build_email_sender = lambda: FakeSender()
            hubspot_module.refresh_access_token = lambda refresh_token: {
                "access_token": "refreshed-access-token",
                "refresh_token": "refreshed-refresh-token",
                "expires_in": 3600,
            }
            hubspot_module.upsert_contact = lambda access_token, email, first_name="", last_name="", phone="": {
                "id": f"contact-{email}",
                "access_token": access_token,
            }
            activity_calls: list[str] = []

            def fake_log_activity(access_token, contact_id, subject, body, activity_type="NOTE"):
                activity_calls.append(access_token)
                return {"id": f"note-{contact_id}"}

            hubspot_module.log_activity = fake_log_activity

            with client_context() as client:
                self.login(client, "admin-user", "admin-pass")

                status = client.get("/admin/crm/status")
                self.assertEqual(status.status_code, 200, status.text)
                status_payload = status.json()
                self.assertTrue(status_payload["connected"])
                self.assertEqual(status_payload["token_status"], "connected")
                self.assertTrue(status_payload["sync_preferences"]["bulk_email"])

                disable = client.put("/admin/crm/preferences", json={"event": "bulk_email", "enabled": False})
                self.assertEqual(disable.status_code, 200, disable.text)
                self.assertFalse(disable.json()["sync_preferences"]["bulk_email"])

                disabled_send = client.post(
                    "/admin/send_bulk_email",
                    json={
                        "recipients": ["lead.one@example.com"],
                        "subject": "Disabled CRM sync",
                        "body": "Testing persisted campaign with sync disabled.",
                    },
                )
                self.assertEqual(disabled_send.status_code, 200, disabled_send.text)
                disabled_payload = disabled_send.json()
                self.assertTrue(disabled_payload["campaign_id"])
                self.assertEqual(disabled_payload["crm_sync"]["status"], "skipped")

                recent_campaigns = TEST_APP_DB.get_recent_email_campaigns(limit=5)
                self.assertTrue(any(item["campaign_id"] == disabled_payload["campaign_id"] for item in recent_campaigns))
                self.assertTrue(
                    any(
                        item["event"] == "bulk_email_logged" and item["status"] == "skipped"
                        for item in TEST_APP_DB.get_sync_log(limit=10)
                    )
                )

                enable = client.put("/admin/crm/preferences", json={"event": "bulk_email", "enabled": True})
                self.assertEqual(enable.status_code, 200, enable.text)
                self.assertTrue(enable.json()["sync_preferences"]["bulk_email"])

                TEST_APP_DB.save_crm_tokens(
                    user_id="admin@example.com",
                    provider="hubspot",
                    access_token="expired-access-token",
                    refresh_token="stale-refresh-token",
                    expires_at=datetime.utcnow() - timedelta(minutes=10),
                    portal_id="portal-123",
                )

                enabled_send = client.post(
                    "/admin/send_bulk_email",
                    json={
                        "recipients": ["lead.two@example.com"],
                        "subject": "Enabled CRM sync",
                        "body": "Testing persisted campaign with sync enabled.",
                    },
                )
                self.assertEqual(enabled_send.status_code, 200, enabled_send.text)
                enabled_payload = enabled_send.json()
                self.assertEqual(enabled_payload["crm_sync"]["status"], "synced")
                self.assertEqual(enabled_payload["crm_sync"]["logged"], 1)
                self.assertIn("refreshed-access-token", activity_calls)

                refreshed_tokens = TEST_APP_DB.get_crm_tokens("admin@example.com", "hubspot")
                self.assertEqual(refreshed_tokens["access_token"], "refreshed-access-token")

                sync_events = TEST_APP_DB.get_sync_log(limit=20)
                self.assertTrue(
                    any(item["event"] == "hubspot_token_refresh" and item["status"] == "success" for item in sync_events)
                )
                self.assertTrue(
                    any(item["event"] == "bulk_email_logged" and item["status"] == "success" for item in sync_events)
                )
        finally:
            admin_crm_module.exchange_code_for_tokens = original_exchange_code
            admin_crm_module.get_portal_info = original_get_portal_info
            admin_sendbulk_module._build_email_sender = original_build_sender
            hubspot_module.refresh_access_token = original_refresh_access_token
            hubspot_module.upsert_contact = original_upsert_contact
            hubspot_module.log_activity = original_log_activity
