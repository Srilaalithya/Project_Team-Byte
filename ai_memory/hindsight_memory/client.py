"""Hindsight Cloud client setup. Importing this module makes no API request."""

import os
from pathlib import Path

from dotenv import load_dotenv
from hindsight_client import Hindsight


DEFAULT_BANK_ID = "deployment-memory"
_MODULE_ENV_FILE = Path(__file__).resolve().parents[1] / ".env"


def make_client() -> Hindsight:
    """Create a client from ai_memory/.env (or already-set environment vars)."""
    load_dotenv(_MODULE_ENV_FILE)
    api_key = os.getenv("HINDSIGHT_API_KEY")
    if not api_key:
        raise RuntimeError(
            "HINDSIGHT_API_KEY is missing. Copy ai_memory/.env.example to "
            "ai_memory/.env and add your Hindsight Cloud key."
        )

    return Hindsight(
        base_url=os.getenv("HINDSIGHT_BASE_URL", "https://api.hindsight.ai"),
        api_key=api_key,
    )


def get_bank_id() -> str:
    """Return the configured bank ID (the bank's ID, not its display name)."""
    load_dotenv(_MODULE_ENV_FILE)
    bank_id = os.getenv("HINDSIGHT_BANK_ID", DEFAULT_BANK_ID).strip()
    if not bank_id:
        raise RuntimeError("HINDSIGHT_BANK_ID must not be empty.")
    return bank_id
