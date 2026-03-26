from __future__ import annotations

import atexit
import importlib
import os
import sys
import unittest
from contextlib import contextmanager
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from fastapi.testclient import TestClient


ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
load_dotenv(BACKEND / ".env")

ORIGINAL_LEGACY_DB_NAME = os.getenv("LEGACY_DB_NAME", "pravaha")
ORIGINAL_APP_DB_NAME = os.getenv("APP_DB_NAME", "pravaha_app")
TEST_SUFFIX = os.getenv("PRAVAHA_TEST_RUN_ID", uuid4().hex[:8])
TEST_LEGACY_DB_NAME = f"{ORIGINAL_LEGACY_DB_NAME}_test_{TEST_SUFFIX}"
TEST_APP_DB_NAME = f"{ORIGINAL_APP_DB_NAME}_test_{TEST_SUFFIX}"

os.environ["LEGACY_DB_NAME"] = TEST_LEGACY_DB_NAME
os.environ["APP_DB_NAME"] = TEST_APP_DB_NAME
os.environ.setdefault("ENABLE_AUTOMATION_SCHEDULER", "0")

sys.path.insert(0, str(BACKEND))

database_module = importlib.import_module("utils.database")


def _map_db_name(db_name: str) -> str:
    mapping = {
        "pravaha": TEST_LEGACY_DB_NAME,
        ORIGINAL_LEGACY_DB_NAME: TEST_LEGACY_DB_NAME,
        "pravaha_app": TEST_APP_DB_NAME,
        ORIGINAL_APP_DB_NAME: TEST_APP_DB_NAME,
    }
    return mapping.get(db_name, db_name)


class TestDatabase(database_module.Database):
    def __init__(self, db_name: str):
        super().__init__(_map_db_name(db_name))


TEST_LEGACY_DB = TestDatabase(TEST_LEGACY_DB_NAME)
TEST_APP_DB = TestDatabase(TEST_APP_DB_NAME)

database_module.LEGACY_DB_NAME = TEST_LEGACY_DB_NAME
database_module.APP_DB_NAME = TEST_APP_DB_NAME
database_module.Database = TestDatabase
database_module.db = TEST_LEGACY_DB
database_module.app_db = TEST_APP_DB

auth_module = importlib.import_module("utils.auth")
analytics_module = importlib.import_module("utils.analytics")
chat_module = importlib.import_module("routers.chat")
buyer_chat_module = importlib.import_module("routers.chat.buyer_chat")
admin_module = importlib.import_module("routers.admin")
admin_proposals_module = importlib.import_module("routers.admin.proposals")
admin_crm_module = importlib.import_module("routers.admin.crm")
admin_intelligence_module = importlib.import_module("routers.admin.intelligence")
admin_automations_module = importlib.import_module("routers.admin.automations")
admin_sendbulk_module = importlib.import_module("routers.admin.sendbulk")
generate_proposal_module = importlib.import_module("routers.admin.generate_proposal")
chatbot_module = importlib.import_module("utils.chatbot")
call_module = importlib.import_module("utils.call")
hubspot_module = importlib.import_module("utils.hubspot")
automations_module = importlib.import_module("utils.automations")
main_module = importlib.import_module("main")


def _patch_module_database(module) -> None:
    if hasattr(module, "Database"):
        module.Database = TestDatabase
    if hasattr(module, "APP_DB_NAME"):
        module.APP_DB_NAME = TEST_APP_DB_NAME
    if hasattr(module, "LEGACY_DB_NAME"):
        module.LEGACY_DB_NAME = TEST_LEGACY_DB_NAME


for module in [
    auth_module,
    analytics_module,
    chat_module,
    buyer_chat_module,
    admin_module,
    admin_proposals_module,
    admin_crm_module,
    admin_intelligence_module,
    admin_automations_module,
    admin_sendbulk_module,
    generate_proposal_module,
    chatbot_module,
    call_module,
    hubspot_module,
    automations_module,
    main_module,
]:
    _patch_module_database(module)

auth_module.db = TEST_LEGACY_DB
analytics_module.db = TEST_LEGACY_DB
main_module.db = TEST_LEGACY_DB


def _close_clients() -> None:
    try:
        TEST_APP_DB.client.close()
    except Exception:
        pass
    if TEST_LEGACY_DB.client is not TEST_APP_DB.client:
        try:
            TEST_LEGACY_DB.client.close()
        except Exception:
            pass


atexit.register(_close_clients)


def reset_test_state() -> None:
    TEST_LEGACY_DB.client.drop_database(TEST_LEGACY_DB_NAME)
    TEST_APP_DB.client.drop_database(TEST_APP_DB_NAME)
    chat_module.chatbots.clear()
    buyer_chat_module.buyer_bots.clear()
    main_module.active_coaching_sessions.clear()


def create_user(username: str, password_hash: str, role: str = "user", email: str | None = None) -> dict:
    email = email or f"{username}@example.com"
    TEST_LEGACY_DB.create_user(username, email, password_hash, role=role)
    return TEST_LEGACY_DB.get_user_by_username(username)


def seed_proposal(
    proposal_id: str,
    created_by: str = "admin@example.com",
    title: str = "Smoke Proposal",
    html_content: str = "<p>Proposal</p>",
    markdown_content: str = "# Proposal",
    documents_used: list[str] | None = None,
) -> str:
    return TEST_APP_DB.save_proposal_with_id(
        html_content=html_content,
        markdown_content=markdown_content,
        created_by=created_by,
        documents_used=documents_used or ["pricing.md"],
        proposal_id=proposal_id,
        title=title,
    )


def seed_admin_session_data() -> None:
    now = automations_module.datetime.utcnow()
    TEST_LEGACY_DB.proposals_col.insert_one(
        {
            "proposal_id": "legacy-proposal-1",
            "title": "Legacy Proposal",
            "created_at": now,
            "status": "active",
            "views": 3,
            "buyer_sessions": [
                {
                    "session_id": "legacy-session",
                    "buyer_name": "Legacy Buyer",
                    "buyer_email": "legacy-buyer@example.com",
                    "started_at": now,
                    "last_active": now,
                    "messages": [{"role": "user", "content": "Need pricing clarity", "timestamp": now}],
                }
            ],
        }
    )
    TEST_LEGACY_DB.chats.insert_one({"created_at": now, "sessions": []})
    TEST_LEGACY_DB.email_campaigns.insert_one(
        {
            "campaign_id": "legacy-campaign-1",
            "subject": "ROI follow-up",
            "body": "Value recap",
            "recipients": ["legacy-buyer@example.com"],
            "sent_count": 1,
            "failed_count": 0,
            "results": [{"recipient": "legacy-buyer@example.com", "status": "sent"}],
            "created_at": now,
        }
    )
    TEST_LEGACY_DB.calls_col.insert_one(
        {
            "call_id": "legacy-call-1",
            "summary": "Budget question and next steps.",
            "transcript": "We discussed budget, ROI, and implementation timing.",
            "created_at": now,
            "duration_seconds": 180,
            "objection_summary": {"risk_level": "medium"},
        }
    )


@contextmanager
def client_context():
    with TestClient(main_module.app) as client:
        yield client


class IntegrationTestCase(unittest.TestCase):
    def setUp(self) -> None:
        reset_test_state()

    def hashed_password(self, password: str) -> str:
        return auth_module.get_password_hash(password)

    def create_user(self, username: str, password: str, role: str = "user", email: str | None = None) -> dict:
        return create_user(username, self.hashed_password(password), role=role, email=email)

    def login(self, client: TestClient, username: str, password: str) -> dict:
        response = client.post(
            "/token",
            data={"username": username, "password": password},
            headers={"Accept": "application/json", "Content-Type": "application/x-www-form-urlencoded"},
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()
