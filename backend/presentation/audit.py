import logging
import os
from fastapi import APIRouter, Header, HTTPException, Request
from audit_log.tracker import LogEntry, MemoryLogTracker
from data_access.audit_repository import AuditRepository

tracker = MemoryLogTracker()
repository = AuditRepository()
router = APIRouter(prefix="/api/audit", tags=["audit"])
SKIP = ("/docs", "/openapi.json", "/favicon.ico")

def record(request: Request, status_code: int):
    if request.url.path in SKIP:
        return
    ip = request.client.host if request.client else "unknown"
    entry = LogEntry(ip, f"{request.method} {request.url.path}"[:255], status_code)
    tracker.record_log(entry)
    try:
        repository.save(entry)
    except Exception:
        logging.exception("Gagal menyimpan audit log")

async def audit_middleware(request: Request, call_next):
    try:
        response = await call_next(request)
    except Exception:
        record(request, 500)
        raise
    record(request, response.status_code)
    return response

@router.get("")
def audit_summary(x_audit_key: str = Header(default="")):
    key = os.getenv("AUDIT_KEY")
    if not key or x_audit_key != key:
        raise HTTPException(404)
    return {"total_request": tracker.total,
            "per_status": tracker.get_frequency_by_status(),
            "endpoint_per_status": tracker.endpoints,
            "jumlah_ip_unik": len(tracker.unique_ips),
            "riwayat": repository.latest()}

