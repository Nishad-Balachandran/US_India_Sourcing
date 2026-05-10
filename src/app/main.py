from fastapi import FastAPI

from app.api.routes import router
from app.core.db import init_db

app = FastAPI(
    title="US-India Trust-First Agentic Sourcing Platform",
    version="0.1.0",
    description="End-to-end AI agent platform for USA-India B2B sourcing with trust, compliance, and orchestration.",
)


@app.on_event("startup")
def startup_init() -> None:
    init_db()


app.include_router(router)
