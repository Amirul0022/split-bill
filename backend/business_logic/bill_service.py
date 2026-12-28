from business_logic.exceptions import NotFoundError
from business_logic.interfaces import IBillRepository
from business_logic.service import SplitService
from business_logic.strategies import EqualCharge, HighestSpenderCharge, ProportionalCharge

STRATEGIES = {"proportional": ProportionalCharge, "equal": EqualCharge,
              "highest": HighestSpenderCharge}

class BillService:
    def __init__(self, repository: IBillRepository):
        self.repository = repository

    def list(self):
        return [{"id": b.id, "title": b.title} for b in self.repository.list()]

    def create(self, data):
        self._check(data)
        return self.detail(self.repository.save(data).id)

    def update(self, bill_id, data):
        bill = self._find(bill_id)
        self._check(data)
        self.repository.save(data, bill)
        return self.detail(bill_id)

    def delete(self, bill_id):
        self.repository.delete(self._find(bill_id))

    def detail(self, bill_id, method="proportional"):
        bill = self._find(bill_id)
        names = {m.id: m.name for m in bill.members}
        items = [{"name": i.name, "price": i.price, "quantity": i.quantity,
                  "members": [names[a.member_id] for a in i.assignments]} for i in bill.items]
        splitter = SplitService(STRATEGIES[method]())
        totals = splitter.calculate(list(names.values()), items, bill.tax, bill.discount)
        payer = next(m.name for m in bill.members if m.is_payer)
        return {"id": bill.id, "title": bill.title, "payer": payer, "tax": bill.tax,
                "discount": bill.discount, "items": items, "totals": totals,
                "total": sum(totals.values()),
                "transfers": splitter.transfers(totals, payer)}

    def _find(self, bill_id):
        bill = self.repository.get(bill_id)
        if bill is None:
            raise NotFoundError("Tagihan tidak ditemukan")
        return bill

    def _check(self, data):
        SplitService(ProportionalCharge()).calculate(
            data["members"], data["items"], data["tax"], data["discount"])
