from __future__ import annotations

import hashlib
from datetime import datetime
from uuid import uuid4

from app.core.db import APIKey, Tenant, db_session


def register_tenant(name: str, email: str, plan: str = "starter") -> tuple[str, str]:
    """
    Register a new tenant and return tenant_id and initial API key.
    Returns: (tenant_id, raw_api_key)
    """
    tenant_id = str(uuid4())
    now = datetime.utcnow()
    
    with db_session() as session:
        tenant = Tenant(
            tenant_id=tenant_id,
            name=name,
            email=email,
            plan=plan,
            created_at=now,
            updated_at=now,
        )
        session.add(tenant)
        session.flush()
        
        # Create initial API key
        key_id = str(uuid4())
        raw_key = f"sk_{tenant_id}_{uuid4().hex[:24]}"
        key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
        
        api_key = APIKey(
            key_id=key_id,
            tenant_id=tenant_id,
            key_hash=key_hash,
            name="default",
            active=True,
            created_at=now,
            last_used_at=None,
        )
        session.add(api_key)
    
    return tenant_id, raw_key


def generate_api_key(tenant_id: str, name: str = "api-key") -> str:
    """Generate a new API key for a tenant. Returns raw key (store securely!)."""
    key_id = str(uuid4())
    raw_key = f"sk_{tenant_id}_{uuid4().hex[:24]}"
    key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
    now = datetime.utcnow()
    
    with db_session() as session:
        api_key = APIKey(
            key_id=key_id,
            tenant_id=tenant_id,
            key_hash=key_hash,
            name=name,
            active=True,
            created_at=now,
            last_used_at=None,
        )
        session.add(api_key)
    
    return raw_key


def verify_api_key(raw_key: str) -> str | None:
    """Verify API key and return tenant_id if valid. Returns None if invalid."""
    key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
    
    with db_session() as session:
        api_key = session.query(APIKey).filter(
            APIKey.key_hash == key_hash,
            APIKey.active == True,
        ).first()
        
        if api_key is None:
            return None
        
        # Update last_used_at
        api_key.last_used_at = datetime.utcnow()
        session.merge(api_key)
        return api_key.tenant_id


def get_tenant(tenant_id: str) -> dict | None:
    """Fetch tenant details by ID."""
    with db_session() as session:
        tenant = session.query(Tenant).filter(Tenant.tenant_id == tenant_id).first()
        if tenant is None:
            return None
        return {
            "tenant_id": tenant.tenant_id,
            "name": tenant.name,
            "email": tenant.email,
            "plan": tenant.plan,
            "created_at": tenant.created_at.isoformat(),
            "updated_at": tenant.updated_at.isoformat(),
        }
