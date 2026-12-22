from data_access.models import Bill, BillMember, Item, ItemAssignment, User

class BillRepository:
    def __init__(self, db):
        self.db = db

    def list(self):
        return self.db.query(Bill).order_by(Bill.id.desc()).all()

    def get(self, bill_id):
        return self.db.get(Bill, bill_id)

    def save(self, data, bill=None):
        if bill is None:
            bill = Bill(owner_id=self._default_user().id)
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

    def _default_user(self):
        # sementara, sampai fitur login dibuat
        user = self.db.query(User).filter_by(username="demo").first()
        if user is None:
            user = User(username="demo", password_hash="belum-ada-login")
            self.db.add(user)
            self.db.flush()
        return user
