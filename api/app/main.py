"""The DeepFake Shield API."""
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select

from app.cleanup import sweep_forever
from app.config import get_settings
from app.db import SessionLocal, engine
from app.detection.model import load_model
from app.models import Base, ModelVersion
from app.routers import admin, auth, scans

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(engine)  # does nothing for tables that already exist
    await asyncio.to_thread(load_model)  # download model.onnx from MODEL_URL if needed
    sweeper = asyncio.create_task(sweep_forever())
    try:
        yield
    finally:
        sweeper.cancel()


# FastAPI's built-in OpenTelemetry support is switched off: this project does not use it,
# and it can fail when a different version of the opentelemetry packages is installed.
app = FastAPI(
    title="DeepFake Shield API",
    version="1.0",
    lifespan=lifespan,
    telemetry={"tracing": False, "metrics": False, "logs": False},
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,  # only the web app's address, never "*"
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router)
app.include_router(scans.router)
app.include_router(admin.router)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_request: Request, exc: RequestValidationError):
    """422 with one entry per field. The submitted value is left out, so a password is never echoed back."""
    errors = [
        {"loc": list(err["loc"]), "msg": err["msg"], "type": err["type"]} for err in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": errors})


@app.get("/api/health")
def health():
    with SessionLocal() as db:
        active = db.scalar(select(ModelVersion.version).where(ModelVersion.is_active.is_(True)))
    return {"status": "ok", "model_version": active}
