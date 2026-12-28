from types import SimpleNamespace as Obj

from business_logic.bill_service import BillService
from business_logic.interfaces import IBillRepository
from business_logic.service import SplitService
from business_logic.strategies import HighestSpenderCharge


class MemoryBillRepository(IBillRepository):
    """Implementasi kedua: menyimpan di memori, tanpa database."""
    def __init__(self):
        self.rows = {}

    def list(self):
        return list(self.rows.values())

    def get(self, bill_id):
        return self.rows.get(bill_id)

    def save(self, data, bill=None):
        bill_id = bill.id if bill else len(self.rows) + 1
        ids = {name: i for i, name in enumerate(data["members"])}
        self.rows[bill_id] = Obj(
            id=bill_id, title=data["title"], tax=data["tax"], discount=data["discount"],
            members=[Obj(id=i, name=n, is_payer=n == data["payer"]) for n, i in ids.items()],
            items=[Obj(name=r["name"], price=r["price"], quantity=r["quantity"],
                       assignments=[Obj(member_id=ids[n]) for n in r["members"]])
                   for r in data["items"]])
        return self.rows[bill_id]

    def delete(self, bill):
        del self.rows[bill.id]


def test_bill_service_dengan_repository_lain():
    service = BillService(MemoryBillRepository())
    bill = service.create({"title": "Kopi", "payer": "Ayu", "members": ["Ayu", "Resti"],
                           "tax": 1000, "discount": 0, "items": [
                               {"name": "Latte", "price": 10000, "quantity": 1,
                                "members": ["Resti"]}]})
    assert bill["total"] == 11000
    service.delete(bill["id"])
    assert service.list() == []


def test_strategi_baru_tanpa_mengubah_split_service():
    items = [{"name": "A", "price": 5000, "quantity": 1, "members": ["Ayu"]},
             {"name": "B", "price": 9000, "quantity": 1, "members": ["Resti"]}]
    totals = SplitService(HighestSpenderCharge()).calculate(["Ayu", "Resti"], items, tax=1000)
    assert totals == {"Ayu": 5000, "Resti": 10000}
