from data_access.receipt_repository import ReceiptRepository
from presentation import receipts
from tests.test_api import BILL


def test_receipt_is_stored_in_database(client, tmp_path, monkeypatch):
    monkeypatch.setattr(receipts, "UPLOAD_DIR", tmp_path)
    bill_id = client.post("/api/bills", json=BILL).json()["id"]
    image = b"\x89PNG" + b"x" * 200_000  # lebih besar dari batas BLOB biasa (64 KB)
    files = {"file": ("a.png", image, "image/png")}
    assert client.post(f"/api/bills/{bill_id}/receipt", files=files).status_code == 200
    assert ReceiptRepository().get_content(bill_id)[0] == image

    # folder hilang (deploy ulang): foto tetap bisa diambil dari database
    for path in tmp_path.iterdir():
        path.unlink()
    assert client.get(f"/api/bills/{bill_id}/receipt").content == image

    assert client.delete(f"/api/bills/{bill_id}").status_code == 204
    assert ReceiptRepository().get_content(bill_id) is None
