import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.models import Branch, Order, OrderItem, Product  # noqa: F401
from app.routers import admin, branches, orders, products
from app.seed import seed_if_empty


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="JIM Pharmacy API",
    description="Catalog and order API for JIM Pharmacy (Uttara + sub-branches).",
    version="1.0.0",
    lifespan=lifespan,
)


def _cors_origins() -> list[str]:
    """Allowed website origins. Set CORS_ORIGINS (comma-separated) in production,
    e.g. https://jim-pharmacy-web.onrender.com"""
    origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
    extra = os.getenv("CORS_ORIGINS", "")
    for origin in extra.split(","):
        origin = origin.strip().rstrip("/")
        if origin and origin not in origins:
            origins.append(origin)
    return origins


app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(branches.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router)


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "jim-pharmacy-api", "docs": "/docs", "health": "/api/health"}


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "jim-pharmacy"}