from __future__ import annotations

from fastapi import Depends, HTTPException, Header

from app.core.tenant import verify_api_key


async def get_tenant_id(x_api_key: str = Header(...)) -> str:
    """FastAPI dependency to extract and verify tenant from API key."""
    tenant_id = verify_api_key(x_api_key)
    if tenant_id is None:
        raise HTTPException(status_code=401, detail="Invalid or expired API key")
    return tenant_id
