from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import uuid4

from app.core.db import WorkflowRun, db_session


def create_run(tenant_id: str, buyer_name: str, request_text: str, status: str = "queued", max_attempts: int = 3) -> str:
    run_id = str(uuid4())
    now = datetime.utcnow()
    with db_session() as session:
        row = WorkflowRun(
            run_id=run_id,
            tenant_id=tenant_id,
            buyer_name=buyer_name,
            request_text=request_text,
            status=status,
            result_json=None,
            error_message=None,
            attempt=1,
            max_attempts=max_attempts,
            last_attempted_at=None,
            created_at=now,
            updated_at=now,
        )
        session.add(row)
    return run_id


def update_run_status(run_id: str, status: str, result_json: dict[str, Any] | None = None, error_message: str | None = None, increment_attempt: bool = False) -> None:
    with db_session() as session:
        row = session.get(WorkflowRun, run_id)
        if row is None:
            return
        row.status = status
        row.result_json = result_json
        row.error_message = error_message
        row.updated_at = datetime.utcnow()
        row.last_attempted_at = datetime.utcnow()
        if increment_attempt:
            row.attempt += 1


def get_run(tenant_id: str, run_id: str) -> dict[str, Any] | None:
    with db_session() as session:
        row = session.query(WorkflowRun).filter(
            WorkflowRun.run_id == run_id,
            WorkflowRun.tenant_id == tenant_id,
        ).first()
        if row is None:
            return None
        return {
            "run_id": row.run_id,
            "buyer_name": row.buyer_name,
            "request_text": row.request_text,
            "status": row.status,
            "result": row.result_json,
            "error_message": row.error_message,
            "attempt": row.attempt,
            "max_attempts": row.max_attempts,
            "last_attempted_at": row.last_attempted_at.isoformat() if row.last_attempted_at else None,
            "created_at": row.created_at.isoformat(),
            "updated_at": row.updated_at.isoformat(),
        }


def list_runs(tenant_id: str, limit: int = 20) -> list[dict[str, Any]]:
    with db_session() as session:
        rows = session.query(WorkflowRun).filter(
            WorkflowRun.tenant_id == tenant_id,
        ).order_by(WorkflowRun.created_at.desc()).limit(limit).all()
        return [
            {
                "run_id": row.run_id,
                "buyer_name": row.buyer_name,
                "status": row.status,
                "attempt": row.attempt,
                "max_attempts": row.max_attempts,
                "created_at": row.created_at.isoformat(),
                "updated_at": row.updated_at.isoformat(),
            }
            for row in rows
        ]


def send_to_dead_letter_queue(tenant_id: str, run_id: str, buyer_name: str, request_text: str, error: str, attempts: int) -> None:
    from app.core.db import DeadLetterRun
    dlq_id = str(uuid4())
    now = datetime.utcnow()
    with db_session() as session:
        row = DeadLetterRun(
            dlq_id=dlq_id,
            tenant_id=tenant_id,
            run_id=run_id,
            buyer_name=buyer_name,
            request_text=request_text,
            final_error=error,
            attempts_exhausted=attempts,
            created_at=now,
        )
        session.add(row)


def list_dead_letter_queue(tenant_id: str, limit: int = 20) -> list[dict[str, Any]]:
    from app.core.db import DeadLetterRun
    with db_session() as session:
        rows = session.query(DeadLetterRun).filter(
            DeadLetterRun.tenant_id == tenant_id,
        ).order_by(DeadLetterRun.created_at.desc()).limit(limit).all()
        return [
            {
                "dlq_id": row.dlq_id,
                "run_id": row.run_id,
                "buyer_name": row.buyer_name,
                "final_error": row.final_error,
                "attempts_exhausted": row.attempts_exhausted,
                "created_at": row.created_at.isoformat(),
            }
            for row in rows
        ]
