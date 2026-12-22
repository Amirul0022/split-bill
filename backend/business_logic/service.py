from business_logic.exceptions import BusinessRuleError
from business_logic.strategies import IChargeStrategy, divide

class SplitService:
    def __init__(self, strategy: IChargeStrategy):
        self.strategy = strategy

    def calculate(self, members, items, tax=0, discount=0):
        if not members or not items:
            raise BusinessRuleError("Anggota dan menu tidak boleh kosong")
        if tax < 0 or discount < 0:
            raise BusinessRuleError("Pajak dan diskon tidak boleh negatif")

        subtotals = {name: 0 for name in members}
        for item in items:
            buyers = item["members"]
            if not buyers:
                raise BusinessRuleError(f"Menu {item['name']} belum ada pemesan")
            if any(b not in subtotals for b in buyers):
                raise BusinessRuleError(f"Pemesan {item['name']} bukan anggota")
            if item["price"] <= 0 or item["quantity"] < 1:
                raise BusinessRuleError("Harga dan jumlah harus lebih dari nol")
            shares = divide(item["price"] * item["quantity"], [1] * len(buyers))
            for buyer, share in zip(buyers, shares):
                subtotals[buyer] += share

        if discount > sum(subtotals.values()) + tax:
            raise BusinessRuleError("Diskon melebihi total tagihan")

        values = list(subtotals.values())
        charges = self.strategy.split(tax - discount, values)
        totals = {n: v + c for n, v, c in zip(subtotals, values, charges)}
        if any(t < 0 for t in totals.values()):
            raise BusinessRuleError("Diskon membuat tagihan anggota negatif")
        return totals

    def transfers(self, totals, payer):
        if payer not in totals:
            raise BusinessRuleError("Pembayar bukan anggota")
        return [{"from": n, "to": payer, "amount": t}
                for n, t in totals.items() if n != payer and t > 0]
