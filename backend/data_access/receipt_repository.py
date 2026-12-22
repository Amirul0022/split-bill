from data_access.database import SessionLocal
from data_access.models import Bill

class ReceiptRepository:
    def get_filename(self, bill_id):
        with SessionLocal() as db:
            bill = db.get(Bill, bill_id)
            return (bill is not None, bill.receipt_image if bill else None)

    def set_filename(self, bill_id, filename):
        with SessionLocal() as db:
            db.get(Bill, bill_id).receipt_image = filename
            db.commit()
