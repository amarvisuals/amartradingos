import os
import re
import pytest
from pydantic import ValidationError
from services.api.config import Settings, get_settings


def test_safety_settings_defaults():
    settings = Settings()
    assert settings.LIVE_EXECUTION_ENABLED is False, "LIVE_EXECUTION_ENABLED must default to False"
    assert settings.MT5_READ_ONLY is True, "MT5_READ_ONLY must default to True"
    assert settings.HOST == "127.0.0.1", "Must bind to localhost by default"


def test_tamper_live_execution_fails_closed():
    with pytest.raises(ValidationError) as excinfo:
        Settings(LIVE_EXECUTION_ENABLED=True)
    assert "CRITICAL SAFETY VIOLATION" in str(excinfo.value)


def test_tamper_mt5_read_only_fails_closed():
    with pytest.raises(ValidationError) as excinfo:
        Settings(MT5_READ_ONLY=False)
    assert "CRITICAL SAFETY VIOLATION" in str(excinfo.value)


def test_no_mt5_order_send_in_entire_codebase():
    """
    Scans every Python file in services/, database/, shared/ to prove
    that no MT5 live order execution or mutation calls exist.
    """
    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
    forbidden_patterns = [
        r"\.order_send\(",
        r"\.OrderSend\(",
        r"\.order_check\(",
        r"\.order_calc_margin\(",
        r"live_order_send",
    ]

    scanned_files = 0
    violations = []

    for root, dirs, files in os.walk(project_root):
        # Skip venv, git, node_modules, tests
        if any(skip in root for skip in ["venv", ".git", "node_modules", "tests", ".next", "__pycache__"]):
            continue
        for file in files:
            if file.endswith(".py"):
                file_path = os.path.join(root, file)
                scanned_files += 1
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
                    for pattern in forbidden_patterns:
                        matches = re.findall(pattern, content)
                        if matches:
                            violations.append(f"Forbidden execution call '{pattern}' found in {file_path}")

    assert scanned_files > 10, f"Expected to scan at least 10 python files, got {scanned_files}"
    assert len(violations) == 0, f"Live execution path detected:\n" + "\n".join(violations)

