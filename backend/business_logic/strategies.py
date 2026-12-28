from abc import ABC, abstractmethod

def divide(total, weights):
    weight_sum = sum(weights)
    shares = [total * w // weight_sum for w in weights]
    remainder = total - sum(shares)
    for i in [i for i, w in enumerate(weights) if w > 0][:remainder]:
        shares[i] += 1
    return shares

class IChargeStrategy(ABC):
    @abstractmethod
    def split(self, charge, subtotals):
        """Bagi pajak/diskon; jumlah hasil harus sama dengan charge."""

class ProportionalCharge(IChargeStrategy):
    def split(self, charge, subtotals):
        return divide(charge, subtotals)

class EqualCharge(IChargeStrategy):
    def split(self, charge, subtotals):
        return divide(charge, [1 if s > 0 else 0 for s in subtotals])

class HighestSpenderCharge(IChargeStrategy):
    """Pajak/diskon ditanggung anggota dengan pesanan terbesar."""
    def split(self, charge, subtotals):
        top = subtotals.index(max(subtotals))
        return [charge if i == top else 0 for i in range(len(subtotals))]
