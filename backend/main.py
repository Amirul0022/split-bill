import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from data_access.database import engine
from presentation.audit import audit_middleware, router as audit_router
from presentation.evaluation import router as evaluation_router
from presentation.handlers import register_handlers
from presentation.routes import router

app = FastAPI(title="Split Bill API")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("FRONTEND_URL", "http://localhost:3000").split(","),
                   allow_methods=["*"], allow_headers=["*"])
app.middleware("http")(audit_middleware)
register_handlers(app)
app.include_router(router)
app.include_router(audit_router)
app.include_router(evaluation_router)

@app.get("/health")
def health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok", "database": "terhubung"}
from presentation.receipts import router as receipt_router
app.include_router(receipt_router)
from presentation.reports import router as report_router
app.include_router(report_router)
