from data_access.database import SessionLocal
from data_access.models import Bill

BILL = {"title": "Kopi", "members": ["Ayu", "Resti"], "payer": "Ayu", "tax": 0, "discount": 0,
        "items": [{"name": "Latte", "price": 10000, "quantity": 1, "members": ["Ayu"]},
                  {"name": "Roti", "price": 9000, "quantity": 1, "members": ["Resti"]}]}

def test_health(client):
    assert client.get("/health").json() == {"status": "ok", "database": "terhubung"}

def test_create_saves_to_database(client):
    response = client.post("/api/bills", json=BILL)
    assert response.status_code == 201
    assert response.json()["totals"] == {"Ayu": 10000, "Resti": 9000}
    with SessionLocal() as db:
        bill = db.get(Bill, response.json()["id"])
        assert bill.title == "Kopi"
        assert len(bill.members) == 2
        assert len(bill.items) == 2

def test_update_and_delete(client):
    bill_id = client.post("/api/bills", json=BILL).json()["id"]
    response = client.put(f"/api/bills/{bill_id}", json={**BILL, "title": "Teh"})
    assert response.json()["title"] == "Teh"
    assert client.get("/api/bills").json() == [{"id": bill_id, "title": "Teh"}]
    assert client.delete(f"/api/bills/{bill_id}").status_code == 204
    assert client.get(f"/api/bills/{bill_id}").status_code == 404

def test_invalid_input_is_rejected(client):
    response = client.post("/api/bills", json={**BILL, "title": None})
    assert response.status_code in (400, 422)
    assert client.get("/api/bills").json() == []

def test_reports(client):
    client.post("/api/bills", json=BILL)
    assert client.get("/api/reports/summary").json()["total"] == 19000
    assert "Kopi,Ayu,Resti,9000" in client.get("/api/reports/csv").text

def test_receipt_rejects_non_image(client):
    bill_id = client.post("/api/bills", json=BILL).json()["id"]
    files = {"file": ("a.txt", b"bukan gambar", "text/plain")}
    assert client.post(f"/api/bills/{bill_id}/receipt", files=files).status_code == 400
