from __future__ import annotations

from backend.tests.support import IntegrationTestCase, client_context


class AuthAndGeneralRoutesTestCase(IntegrationTestCase):
    def test_register_login_me_secure_logout_round_trip(self):
        with client_context() as client:
            root = client.get("/")
            self.assertEqual(root.status_code, 200)

            register = client.post(
                "/register",
                json={
                    "username": "integration-user",
                    "email": "integration-user@example.com",
                    "password": "integration-pass",
                },
            )
            self.assertEqual(register.status_code, 201, register.text)

            login_payload = self.login(client, "integration-user", "integration-pass")
            self.assertEqual(login_payload["role"], "user")

            me = client.get("/me")
            self.assertEqual(me.status_code, 200, me.text)
            self.assertEqual(me.json()["username"], "integration-user")

            secure = client.get("/secure-route")
            self.assertEqual(secure.status_code, 200, secure.text)
            self.assertIn("integration-user", secure.json()["message"])

            logout = client.post("/logout")
            self.assertEqual(logout.status_code, 200, logout.text)

            unauthorized_me = client.get("/me")
            self.assertEqual(unauthorized_me.status_code, 401, unauthorized_me.text)

    def test_admin_guards_block_non_admin_and_allow_admin(self):
        self.create_user("plain-user", "plain-pass", role="user")
        self.create_user("admin-user", "admin-pass", role="admin")

        with client_context() as client:
            self.login(client, "plain-user", "plain-pass")
            blocked = client.get("/admin/analytics")
            self.assertEqual(blocked.status_code, 401, blocked.text)
            self.assertEqual(client.get("/admin/search", params={"q": "lead"}).status_code, 401)
            self.assertEqual(client.get("/admin/onboarding").status_code, 401)
            self.assertEqual(client.get("/admin/crm/status").status_code, 401)
            self.assertEqual(client.delete("/admin/crm/disconnect").status_code, 401)

        with client_context() as client:
            self.login(client, "admin-user", "admin-pass")
            allowed = client.get("/admin/")
            self.assertEqual(allowed.status_code, 200, allowed.text)
            self.assertEqual(allowed.json()["message"], "Admin Endpoint")
            self.assertEqual(client.get("/admin/search", params={"q": "lead"}).status_code, 200)
            self.assertEqual(client.get("/admin/onboarding").status_code, 200)
            self.assertEqual(client.get("/admin/crm/status").status_code, 200)
            self.assertEqual(client.delete("/admin/crm/disconnect").status_code, 200)
