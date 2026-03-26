#!/usr/bin/env python3
"""Unified Pravaha regression runner."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"
BACKEND_PYTHON = BACKEND / ".venv" / "Scripts" / "python.exe"
NPM_EXECUTABLE = shutil.which("npm.cmd") or shutil.which("npm") or ("npm.cmd" if os.name == "nt" else "npm")


def run_step(label: str, command: list[str], cwd: Path) -> None:
    print(f"\n=== {label} ===", flush=True)
    result = subprocess.run(command, cwd=str(cwd))
    if result.returncode != 0:
        raise SystemExit(result.returncode)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run Pravaha smoke, integration, and frontend verification.")
    parser.add_argument("--backend-only", action="store_true", help="Run backend checks only.")
    parser.add_argument("--frontend-only", action="store_true", help="Run frontend checks only.")
    args = parser.parse_args()

    if args.backend_only and args.frontend_only:
        raise SystemExit("Choose either --backend-only or --frontend-only, not both.")

    python = str(BACKEND_PYTHON if BACKEND_PYTHON.exists() else Path(sys.executable))

    if not args.frontend_only:
        run_step("Backend Product Smoke", [python, "scripts/product_smoke.py"], ROOT)
        run_step("Backend Auth Smoke", [python, "scripts/auth_smoke.py"], ROOT)
        run_step("Backend Automation Smoke", [python, "scripts/automation_smoke.py"], ROOT)
        run_step(
            "Backend Integration Tests",
            [python, "-m", "unittest", "discover", "backend/tests", "-v"],
            ROOT,
        )

    if not args.backend_only:
        run_step("Frontend Lint", [NPM_EXECUTABLE, "run", "lint"], FRONTEND)
        run_step("Frontend Build", [NPM_EXECUTABLE, "run", "build"], FRONTEND)

    print("\nPravaha regression suite completed successfully.", flush=True)


if __name__ == "__main__":
    main()
