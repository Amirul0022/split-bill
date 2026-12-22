import pytest
from business_logic.exceptions import BusinessRuleError
from business_logic.service import SplitService
from business_logic.strategies import EqualCharge, ProportionalCharge

MEMBERS = ["Ayu", "Resti"]

def item(name, price, buyers):
    return {"name": name, "price": price, "quantity": 1, "members": buyers}

ITEMS = [
    item("Mie Ayu", 10000, ["Ayu"]),
    item("Keju Ayu", 3000, ["Ayu"]),
    item("Mie Resti", 10000, ["Resti"]),
    item("Keju Resti", 3000, ["Resti"]),
    item("Lemon Tea", 6000, ["Resti"]),
]

@pytest.mark.parametrize("strategy, expected", [
    (ProportionalCharge(), {"Ayu": 14300, "Resti": 20900}),
    (EqualCharge(), {"Ayu": 14600, "Resti": 20600}),
])
def test_split(strategy, expected):
    assert SplitService(strategy).calculate(MEMBERS, ITEMS, tax=3200) == expected

def test_shared_item_keeps_total():
    totals = SplitService(ProportionalCharge()).calculate(
        ["A", "B", "C"], [item("Snack", 10000, ["A", "B", "C"])])
    assert sum(totals.values()) == 10000

def test_item_without_buyer():
    with pytest.raises(BusinessRuleError):
        SplitService(ProportionalCharge()).calculate(MEMBERS, [item("Teh", 5000, [])])

def test_transfers():
    result = SplitService(ProportionalCharge()).transfers({"Ayu": 100, "Resti": 200}, "Ayu")
    assert result == [{"from": "Resti", "to": "Ayu", "amount": 200}]
