"""Run application route/database tests with explicit local provider substitutes.

No populated .env is loaded. A local MongoDB server provides real database
semantics; model calls and document retrieval use deterministic fixtures.
This does not test live provider connectivity or model quality.
"""
from __future__ import annotations

import json
import argparse
import os
from pathlib import Path
import socket
import sys
import unittest
from unittest.mock import patch
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]


def fixture_generation(self, messages, stop=None, run_manager=None, **kwargs):
    from langchain_core.messages import AIMessage
    from langchain_core.outputs import ChatGeneration, ChatResult

    prompt = "\n".join(str(message.content) for message in messages)
    if "expert real-time sales coach" in prompt:
        text = json.dumps({
            "type": "objection", "subtype": "price", "detected": "Budget concern (test fixture)",
            "suggested_response": "Discuss the documented pricing and ROI.", "urgency": "high",
        })
    else:
        text = "Offline model fixture: review the documented pricing, implementation timeline and onboarding steps."
    return ChatResult(generations=[ChatGeneration(message=AIMessage(content=text))])


def main() -> int:
    import dotenv
    from langchain_groq import ChatGroq
    from pymongo import MongoClient

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mongo-uri", default="mongodb://127.0.0.1:27017")
    args = parser.parse_args()
    parsed_uri = urlsplit(args.mongo_uri)
    if parsed_uri.scheme != "mongodb" or parsed_uri.hostname not in {"127.0.0.1", "localhost", "::1"}:
        parser.error("Use a local MongoDB server for isolated tests")
    if parsed_uri.username or parsed_uri.password:
        parser.error("This runner uses only a disposable, unauthenticated local MongoDB server")
    with MongoClient(args.mongo_uri, serverSelectionTimeoutMS=2000) as client:
        client.admin.command("ping")

    # Explicit dummy values replace inherited credentials before app imports.
    environment = {
        "CONNECTION_STRING": args.mongo_uri,
        "SECRET_KEY": "offline-auth-signing-key-for-tests-only",
        "SESSION_SECRET": "offline-session-key-for-tests-only",
        "GROQ_API_KEY": "offline-groq-key",
        "PINECONE_API_KEY": "offline-pinecone-key",
        "COHERE_API_KEY": "offline-cohere-key",
        "LANGCHAIN_API_KEY": "offline-tracing-key",
        "LANGCHAIN_TRACING_V2": "false",
        "LANGCHAIN_TRACING": "false",
        "ENABLE_AUTOMATION_SCHEDULER": "0",
        "ENABLE_LIVE_EMAIL_TESTS": "0",
        "ENABLE_LIVE_CALL_TESTS": "0",
        "VAPI_WEBHOOK_SECRET": "offline-webhook-test-secret",
    }
    original_connect = socket.socket.connect

    def connect_local_only(sock, address):
        if isinstance(address, tuple) and address[0] not in {"127.0.0.1", "::1", "localhost"}:
            raise RuntimeError("External network access is disabled in offline tests")
        return original_connect(sock, address)

    os.chdir(ROOT)
    sys.path.insert(0, str(ROOT))
    sys.path.insert(0, str(ROOT / "backend"))
    with patch.dict(os.environ, environment), \
            patch.object(dotenv, "load_dotenv", return_value=False), \
            patch.object(ChatGroq, "_generate", fixture_generation), \
            patch.object(socket.socket, "connect", connect_local_only):
        from utils.vectorbase import PDFProcessor

        with patch.object(PDFProcessor, "retrieve", return_value=[]):
            suite = unittest.defaultTestLoader.discover(str(ROOT / "backend" / "tests"))
            # A legacy generation module enables tracing during import.
            os.environ["LANGCHAIN_TRACING_V2"] = "false"
            result = unittest.TextTestRunner(verbosity=2).run(suite)
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    raise SystemExit(main())
