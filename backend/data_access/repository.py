from business_logic.interfaces import IBillRepository
from data_access.models import Bill, BillMember, Item, ItemAssignment

class BillRepository(IBillRepository):
    def __init__(self, db, owner_id):
        self.db = db
        self.owner_id = owner_id

    def list(self):
        return self.db.query(Bill).filter_by(owner_id=self.owner_id).order_by(Bill.id.desc()).all()

    def get(self, bill_id):
        return self.db.query(Bill).filter_by(id=bill_id, owner_id=self.owner_id).first()

    def save(self, data, bill=None):
        if bill is None:
            bill = Bill(owner_id=self.owner_id)
            self.db.add(bill)
        else:
            self._clear(bill)
        bill.title = data["title"]
        bill.tax = data["tax"]
        bill.discount = data["discount"]
        members = {n: BillMember(name=n, is_payer=(n == data["payer"])) for n in data["members"]}
        bill.members = list(members.values())
        self.db.flush()
        for row in data["items"]:
            item = Item(name=row["name"], price=row["price"], quantity=row["quantity"])
            item.assignments = [ItemAssignment(member_id=members[n].id) for n in row["members"]]
            bill.items.append(item)
        self.db.commit()
        return bill

    def delete(self, bill):
        self._clear(bill)
        self.db.delete(bill)
        self.db.commit()

    def _clear(self, bill):
        # hapus menu dulu karena item_assignments merujuk ke anggota
        bill.items = []
        self.db.flush()
        bill.members = []
        self.db.flush()
