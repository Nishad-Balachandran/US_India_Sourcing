from __future__ import annotations

import os
import threading
import time
from typing import Any

from redis import Redis
from rq import Queue

from app.core.models import BuyerRequest
from app.core.run_store import create_run, send_to_dead_letter_queue, update_run_status
from app.core.workflow import SourcingPlatformOrchestrator

orchestrator = SourcingPlatformOrchestrator()


def get_executor_mode() -> str:
    # Supported: local, redis
    return os.getenv("WORKFLOW_EXECUTOR", "local").strip().lower()


def redis_url() -> str:
    return os.getenv("REDIS_URL", "redis://localhost:6379/0")


def _to_buyer_request(payload: dict[str, Any]) -> BuyerRequest:
    return BuyerRequest(
        buyer_name=payload["buyer_name"],
        text=payload["request_text"],
        destination_city=payload.get("destination_city", "Dallas"),
        destination_country=payload.get("destination_country", "USA"),
        target_delivery_days=payload.get("target_delivery_days", 45),
        target_unit_price_usd=payload.get("target_unit_price_usd"),
    )


def execute_workflow(payload: dict[str, Any]) -> dict[str, Any]:
    buyer_req = _to_buyer_request(payload)
    result = orchestrator.run_end_to_end(buyer_req)
    return result.model_dump(mode="json")


def _exponential_backoff(attempt: int) -> int:
    # Base delay: 2 seconds, backoff = 2^(attempt-1) seconds
    return min(2 ** (attempt - 1), 300)


def process_workflow_job(tenant_id: str, run_id: str, payload: dict[str, Any]) -> None:
    update_run_status(run_id, status="running")
    try:
        result_json = execute_workflow(payload)
        update_run_status(run_id, status="completed", result_json=result_json)
    except Exception as exc:
        # Fetch run to check attempt count
        from app.core.run_store import get_run
        run = get_run(tenant_id, run_id)
        if run is None:
            return

        attempt = run.get("attempt", 1)
        max_attempts = run.get("max_attempts", 3)

        if attempt < max_attempts:
            # Schedule retry with exponential backoff
            update_run_status(run_id, status="retry_pending", error_message=f"Attempt {attempt} failed: {str(exc)}", increment_attempt=True)
            backoff_seconds = _exponential_backoff(attempt)
            mode = get_executor_mode()
            if mode == "redis":
                conn = Redis.from_url(redis_url())
                queue = Queue("workflow", connection=conn)
                queue.enqueue_in(time.timedelta(seconds=backoff_seconds), process_workflow_job, tenant_id, run_id, payload)
            else:
                # Local mode: schedule retry in daemon thread after backoff
                def delayed_retry():
                    time.sleep(backoff_seconds)
                    process_workflow_job(tenant_id, run_id, payload)
                retry_thread = threading.Thread(target=delayed_retry, daemon=True)
                retry_thread.start()
        else:
            # All retries exhausted, move to dead letter queue
            update_run_status(run_id, status="failed", error_message=f"All {max_attempts} attempts failed: {str(exc)}")
            send_to_dead_letter_queue(
                tenant_id,
                run_id,
                payload["buyer_name"],
                payload["request_text"],
                str(exc),
                max_attempts,
            )


def enqueue_workflow(tenant_id: str, payload: dict[str, Any]) -> str:
    run_id = create_run(tenant_id, payload["buyer_name"], payload["request_text"], status="queued", max_attempts=3)
    mode = get_executor_mode()

    if mode == "redis":
        conn = Redis.from_url(redis_url())
        queue = Queue("workflow", connection=conn)
        queue.enqueue(process_workflow_job, tenant_id, run_id, payload, job_timeout=900)
        return run_id

    # Local fallback executes in a daemon thread to mimic async behavior without Redis.
    worker = threading.Thread(target=process_workflow_job, args=(tenant_id, run_id, payload), daemon=True)
    worker.start()
    return run_id
