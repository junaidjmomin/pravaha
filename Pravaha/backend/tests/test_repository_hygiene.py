import unittest

from scripts.check_repository import credential_signature, forbidden_path


class RepositoryHygieneTests(unittest.TestCase):
    def test_local_environment_is_rejected_at_any_depth(self):
        for name in [".env", "Pravaha/backend/.env", "frontend/.env.local", ".env.production"]:
            with self.subTest(name=name):
                self.assertTrue(forbidden_path(name))

    def test_examples_remain_trackable(self):
        for name in [".env.example", "frontend/.env.local.example"]:
            self.assertFalse(forbidden_path(name))

    def test_build_output_and_worktrees_are_rejected(self):
        for name in [".next/trace", ".claude/worktrees/demo/file", "frontend/node_modules/package/index.js", "backend/.venv/pyvenv.cfg"]:
            self.assertTrue(forbidden_path(name))

    def test_normal_source_is_allowed(self):
        self.assertFalse(forbidden_path("backend/utils/auth.py"))

    def test_generated_provider_fixture_is_detected(self):
        self.assertTrue(credential_signature(b"gsk_" + b"x" * 30))

    def test_generated_github_fixture_is_detected(self):
        self.assertTrue(credential_signature(b"ghp_" + b"x" * 32))

    def test_private_key_header_is_detected(self):
        header = b"-----BEGIN " + b"RSA PRIVATE KEY-----"
        self.assertTrue(credential_signature(header))

    def test_documentation_placeholders_are_allowed(self):
        self.assertFalse(credential_signature(b"GROQ_API_KEY=gsk_..."))
