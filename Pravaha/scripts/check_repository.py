"""Reject tracked local secrets and common embedded credential formats."""
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[2]
TOKEN = re.compile(rb"(?:gsk_[A-Za-z0-9_]{20,}|sk-proj-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|pcsk_[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16})")
PRIVATE_KEY = re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")


def forbidden_path(path: str) -> bool:
    parts = PurePosixPath(path).parts
    filename = parts[-1]
    environment = filename == ".env" or filename.startswith(".env.")
    example = filename in {".env.example", ".env.local.example"}
    return (environment and not example) or any(part in {".claude", ".next", ".venv", "node_modules"} for part in parts)


def credential_signature(content: bytes) -> bool:
    return bool(TOKEN.search(content) or PRIVATE_KEY.search(content))


def main() -> int:
    paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    failures = []
    checked = 0
    for relative in filter(None, paths):
        if forbidden_path(relative):
            failures.append((relative, "local configuration or generated files must not be tracked"))
            continue
        file = ROOT / relative
        if not file.is_file():
            continue
        checked += 1
        if credential_signature(file.read_bytes()):
            failures.append((relative, "credential signature detected; values withheld"))
    for path, reason in failures:
        print(f"FAIL: {path}: {reason}")
    print(f"Repository hygiene: {checked} files checked; {len(failures)} findings.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
