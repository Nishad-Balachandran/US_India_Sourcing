from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.api.deps import get_tenant_id
from app.core.models import BuyerRequest
from app.core.queue import enqueue_workflow, execute_workflow, get_executor_mode
from app.core.run_store import create_run, get_run, list_dead_letter_queue, list_runs, update_run_status
from app.core.tenant import generate_api_key, get_tenant, register_tenant
from app.core.workflow import SourcingPlatformOrchestrator

router = APIRouter(prefix="/api/v1", tags=["agentic-sourcing"])
orchestrator = SourcingPlatformOrchestrator()


class EndToEndRequest(BaseModel):
    buyer_name: str
    request_text: str
    destination_city: str = "Dallas"
    destination_country: str = "USA"
    target_delivery_days: int = 45
    target_unit_price_usd: float | None = None


class AsyncWorkflowResponse(BaseModel):
    run_id: str
    status: str
    executor_mode: str


class TenantRegistrationRequest(BaseModel):
    name: str
    email: str
    plan: str = "starter"


class TenantRegistrationResponse(BaseModel):
    tenant_id: str
    api_key: str
    name: str


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "platform": "trust-first-us-india-agentic-sourcing"}


@router.post("/tenants/register", response_model=TenantRegistrationResponse)
def register_new_tenant(payload: TenantRegistrationRequest):
    """Register a new tenant organization."""
    tenant_id, api_key = register_tenant(payload.name, payload.email, payload.plan)
    return TenantRegistrationResponse(
        tenant_id=tenant_id,
        api_key=api_key,
        name=payload.name,
    )


@router.get("/tenants/me")
def get_current_tenant(tenant_id: str = Depends(get_tenant_id)):
    """Get current tenant details."""
    tenant = get_tenant(tenant_id)
    if tenant is None:
        raise HTTPException(status_code=404, detail="Tenant not found")
    return tenant


@router.post("/tenants/keys/generate")
def create_new_api_key(name: str = "api-key", tenant_id: str = Depends(get_tenant_id)):
    """Generate a new API key for current tenant."""
    api_key = generate_api_key(tenant_id, name)
    return {"api_key": api_key, "name": name}


@router.post("/workflow/end-to-end")
def run_end_to_end(payload: EndToEndRequest, tenant_id: str = Depends(get_tenant_id)):
    payload_dict = payload.model_dump(mode="json")
    run_id = create_run(tenant_id, payload.buyer_name, payload.request_text, status="running")
    try:
        result_json = execute_workflow(payload_dict)
        update_run_status(run_id, status="completed", result_json=result_json)
        return {"run_id": run_id, "status": "completed", "result": result_json}
    except Exception as exc:
        update_run_status(run_id, status="failed", error_message=str(exc))
        raise


@router.post("/workflow/end-to-end/async", response_model=AsyncWorkflowResponse)
def run_end_to_end_async(payload: EndToEndRequest, tenant_id: str = Depends(get_tenant_id)):
    run_id = enqueue_workflow(tenant_id, payload.model_dump(mode="json"))
    return AsyncWorkflowResponse(run_id=run_id, status="queued", executor_mode=get_executor_mode())


@router.get("/workflow/runs")
def get_workflow_runs(limit: int = 20, tenant_id: str = Depends(get_tenant_id)):
    return {"runs": list_runs(tenant_id, limit=min(max(limit, 1), 100))}


@router.get("/workflow/runs/{run_id}")
def get_workflow_run(run_id: str, tenant_id: str = Depends(get_tenant_id)):
    run = get_run(tenant_id, run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@router.get("/workflow/dead-letter-queue")
def get_dead_letter_queue(limit: int = 20, tenant_id: str = Depends(get_tenant_id)):
    return {"dead_letter_runs": list_dead_letter_queue(tenant_id, limit=min(max(limit, 1), 100))}


@router.post("/agents/sourcing-copilot")
def sourcing_copilot(payload: EndToEndRequest, tenant_id: str = Depends(get_tenant_id)):
    buyer_req = BuyerRequest(
        buyer_name=payload.buyer_name,
        text=payload.request_text,
        destination_city=payload.destination_city,
        destination_country=payload.destination_country,
        target_delivery_days=payload.target_delivery_days,
        target_unit_price_usd=payload.target_unit_price_usd,
    )
    requirement = orchestrator.sourcing.build_requirement(buyer_req)
    return requirement.model_dump()


@router.post("/agents/supplier-discovery")
def supplier_discovery(payload: EndToEndRequest, tenant_id: str = Depends(get_tenant_id)):
    buyer_req = BuyerRequest(
        buyer_name=payload.buyer_name,
        text=payload.request_text,
        destination_city=payload.destination_city,
        destination_country=payload.destination_country,
        target_delivery_days=payload.target_delivery_days,
        target_unit_price_usd=payload.target_unit_price_usd,
    )
    requirement = orchestrator.sourcing.build_requirement(buyer_req)
    suppliers = orchestrator.discovery.discover(requirement, top_n=10)
    return {"suppliers": [s.model_dump() for s in suppliers]}
