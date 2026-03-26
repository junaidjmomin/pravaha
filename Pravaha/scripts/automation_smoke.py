#!/usr/bin/env python3
"""Smoke test the automation runtime against a temporary app database."""

from __future__ import annotations

import os
import sys
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
load_dotenv(BACKEND / ".env")

temp_db_name = f"pravaha_app_smoke_{uuid4().hex[:8]}"
os.environ["APP_DB_NAME"] = temp_db_name

sys.path.insert(0, str(BACKEND))

from utils.automations import (  # noqa: E402
    create_automation,
    ensure_default_automations,
    list_automations,
    list_recent_runs,
    run_due_automations_once,
    toggle_automation,
    update_automation,
)
from utils.database import Database  # noqa: E402


def fail(message: str) -> None:
    raise SystemExit(message)


def main() -> None:
    db = Database(temp_db_name)
    try:
        ensure_default_automations()
        defaults = list_automations()
        default_names = {item.get("name") for item in defaults}
        if "Stale Proposal Follow-up" not in default_names or "Manager Daily Brief" not in default_names:
            fail(f"default automations missing: {default_names}")

        created = create_automation(
            {
                "name": "Smoke Daily Brief",
                "type": "manager_daily_brief",
                "description": "Temporary smoke automation.",
                "enabled": True,
                "schedule": {"mode": "interval", "interval_minutes": 1},
                "config": {"review_required": False, "retry_limit": 2},
            },
            created_by="smoke@test.local",
        )
        automation_id = created.get("automation_id")
        if not automation_id:
            fail(f"created automation missing id: {created}")
        if not created.get("next_run_at"):
            fail(f"created automation missing next_run_at: {created}")

        disabled = toggle_automation(automation_id, False)
        if not disabled or disabled.get("enabled") is not False:
            fail(f"toggle off failed: {disabled}")

        enabled = toggle_automation(automation_id, True)
        if not enabled or enabled.get("enabled") is not True or not enabled.get("next_run_at"):
            fail(f"toggle on failed: {enabled}")

        overdue = update_automation(
            automation_id,
            {
                "schedule": {
                    "mode": "interval",
                    "interval_minutes": 1,
                    "next_run_at": "2000-01-01T00:00:00",
                }
            },
        )
        if not overdue:
            fail("failed to update automation schedule")

        results = run_due_automations_once(triggered_by="smoke")
        target_run = next((item for item in results if item.get("automation_id") == automation_id), None)
        if not target_run:
            fail(f"scheduler did not run target automation: {results}")
        if target_run.get("status") != "success":
            fail(f"scheduler run failed: {target_run}")

        runs = list_recent_runs(limit=10, automation_id=automation_id)
        if not runs:
            fail("recent runs missing smoke automation run")
        latest = runs[0]
        if latest.get("status") != "success":
            fail(f"unexpected run status: {latest}")
        if latest.get("max_retries") != 2:
            fail(f"retry metadata missing from run doc: {latest}")

        brief = db.daily_briefs.find_one({"metadata.automation_type": "manager_daily_brief"}, {"_id": 0})
        if not brief:
            fail("manager daily brief was not saved by automation")

        print(f"Automation smoke run completed successfully against {temp_db_name}.")
    finally:
        db.client.drop_database(temp_db_name)


if __name__ == "__main__":
    main()
