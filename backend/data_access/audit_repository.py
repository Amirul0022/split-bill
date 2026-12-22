from data_access.database import SessionLocal
from data_access.models import AuditLog

class AuditRepository:
    def save(self, entry):
        with SessionLocal() as db:
            db.add(AuditLog(**entry._asdict()))
            db.commit()

    def latest(self, limit=50):
        with SessionLocal() as db:
            rows = db.query(AuditLog).order_by(AuditLog.id.desc()).limit(limit).all()
            return [{"ip_address": r.ip_address, "endpoint": r.endpoint,
                     "status_code": r.status_code, "time": r.created_at} for r in rows]
