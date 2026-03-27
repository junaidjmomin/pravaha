from __future__ import annotations

import hmac
import hashlib
import json
import os
import unittest
from uuid import uuid4

from backend.tests.support import IntegrationTestCase, TEST_APP_DB, client_context, main_module


def _signed_request(payload: dict) -> tuple[bytes, dict]:
    body = json.dumps(payload).encode()
    secret = os.getenv("VAPI_WEBHOOK_SECRET")
    headers = {"Content-Type": "application/json"}
    if secret:
        headers["x-vapi-signature"] = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return body, headers


class RealtimeWebhookTestCase(IntegrationTestCase):
    def test_webhook_pushes_real_coaching_tip_over_websocket(self):
        with client_context() as client:
            with client.websocket_connect("/ws/coaching/live-call-1") as websocket:
                payload = {
                    "call_id": "live-call-1",
                    "transcript": "Your pricing feels too expensive for our budget right now.",
                    "role": "customer",
                }
                body, headers = _signed_request(payload)
                response = client.post("/webhook/vapi", content=body, headers=headers)
                self.assertEqual(response.status_code, 200, response.text)
                transcript_event = json.loads(websocket.receive_text())
                self.assertEqual(transcript_event["event"], "transcript")
                self.assertEqual(transcript_event["transcript"]["text"], payload["transcript"])

                tip_event = json.loads(websocket.receive_text())
                self.assertEqual(tip_event["event"], "coaching_tip")
                self.assertIn("type", tip_event["tip"])
                self.assertNotEqual(tip_event["tip"]["type"], "none")

        call_doc = TEST_APP_DB.get_call_by_id("live-call-1")
        self.assertIsNotNone(call_doc)
        self.assertEqual(call_doc["live_transcript"][0]["text"], payload["transcript"])

    def test_webhook_signature_validation(self):
        secret = "integration-secret"
        previous_secret = os.getenv("VAPI_WEBHOOK_SECRET")
        os.environ["VAPI_WEBHOOK_SECRET"] = secret
        try:
            payload = {"call_id": "signed-call", "transcript": "Budget is a concern.", "role": "customer"}
            body = json.dumps(payload).encode()
            signature = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()

            with client_context() as client:
                valid = client.post(
                    "/webhook/vapi",
                    content=body,
                    headers={"x-vapi-signature": signature, "Content-Type": "application/json"},
                )
                self.assertEqual(valid.status_code, 200, valid.text)

                invalid = client.post(
                    "/webhook/vapi",
                    content=body,
                    headers={"x-vapi-signature": "bad-signature", "Content-Type": "application/json"},
                )
                self.assertEqual(invalid.status_code, 401, invalid.text)
        finally:
            if previous_secret is None:
                os.environ.pop("VAPI_WEBHOOK_SECRET", None)
            else:
                os.environ["VAPI_WEBHOOK_SECRET"] = previous_secret


class OptionalLiveProvidersTestCase(IntegrationTestCase):
    def setUp(self) -> None:
        super().setUp()
        self.create_user("admin-user", "admin-pass", role="admin", email="admin@example.com")

    @unittest.skipUnless(
        os.getenv("ENABLE_LIVE_EMAIL_TESTS") == "1" and os.getenv("LIVE_TEST_EMAIL_RECIPIENT"),
        "Live email test disabled. Set ENABLE_LIVE_EMAIL_TESTS=1 and LIVE_TEST_EMAIL_RECIPIENT.",
    )
    def test_live_bulk_email_send(self):
        recipient = os.getenv("LIVE_TEST_EMAIL_RECIPIENT", "")
        subject = f"Pravaha integration test {uuid4().hex[:6]}"
        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")
            response = client.post(
                "/admin/send_bulk_email",
                json={
                    "recipients": [recipient],
                    "subject": subject,
                    "body": "Integration test email from Pravaha.",
                },
            )
            self.assertEqual(response.status_code, 200, response.text)
            payload = response.json()
            self.assertEqual(payload["successful"], 1)

    @unittest.skipUnless(
        os.getenv("ENABLE_LIVE_CALL_TESTS") == "1" and os.getenv("LIVE_TEST_PHONE_NUMBER"),
        "Live call test disabled. Set ENABLE_LIVE_CALL_TESTS=1 and LIVE_TEST_PHONE_NUMBER.",
    )
    def test_live_call_start_and_status(self):
        phone = os.getenv("LIVE_TEST_PHONE_NUMBER", "")
        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")
            started = client.post(
                "/admin/call",
                json={
                    "phone_number": phone,
                    "script": "This is a Pravaha integration test call.",
                    "context": "Integration test context.",
                },
            )
            self.assertEqual(started.status_code, 200, started.text)
            call_id = started.json()["call_id"]

            status = client.get("/admin/call_status", params={"call_id": call_id})
            self.assertEqual(status.status_code, 200, status.text)
            self.assertEqual(status.json()["call_id"], call_id)

    def test_crm_status_shape_without_mocking(self):
        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")
            status = client.get("/admin/crm/status")
            self.assertEqual(status.status_code, 200, status.text)
            payload = status.json()
            self.assertIn("connected", payload)
