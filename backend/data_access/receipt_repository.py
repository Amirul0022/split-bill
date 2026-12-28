from data_access.database import SessionLocal
from data_access.models import Bill, ReceiptFile

class ReceiptRepository:
    def get_filename(self, bill_id, owner_id):
        with SessionLocal() as db:
            bill = db.query(Bill).filter_by(id=bill_id, owner_id=owner_id).first()
            return (bill is not None, bill.receipt_image if bill else None)

    def set_filename(self, bill_id, filename):
        with SessionLocal() as db:
            db.get(Bill, bill_id).receipt_image = filename
            db.commit()

    def save_content(self, bill_id, filename, mime_type, content):
        with SessionLocal() as db:
            row = db.get(ReceiptFile, bill_id) or ReceiptFile(bill_id=bill_id)
            row.filename, row.mime_type = filename, mime_type
            row.size, row.content = len(content), content
            db.add(row)
            db.commit()

    def get_content(self, bill_id):
        with SessionLocal() as db:
            row = db.get(ReceiptFile, bill_id)
            return (row.content, row.mime_type, row.filename) if row else None
