"""Database helpers — SQLite connection, state load/save, and schema init."""
import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).with_name("trade_workflow.db")


def get_db_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_storage() -> None:
    with get_db_connection() as connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS app_state (name TEXT PRIMARY KEY, payload TEXT NOT NULL)"
        )
        connection.commit()


def load_state(name: str, default: list) -> list:
    with get_db_connection() as connection:
        row = connection.execute(
            "SELECT payload FROM app_state WHERE name = ?", (name,)
        ).fetchone()
    if not row:
        return default
    try:
        return json.loads(row["payload"])
    except json.JSONDecodeError:
        return default


def save_state(name: str, payload: list) -> None:
    with get_db_connection() as connection:
        connection.execute(
            "REPLACE INTO app_state (name, payload) VALUES (?, ?)",
            (name, json.dumps(payload)),
        )
        connection.commit()
