from auth.security import check_password, hash_password, make_token, read_token
from tests.test_api import BILL

ACCOUNT = {"username": "lain", "password": "password-lain"}


def test_password_disimpan_sebagai_hash():
    stored = hash_password("rahasia123")
    assert "rahasia123" not in stored
    assert check_password("rahasia123", stored)
    assert not check_password("salah123", stored)


def test_token_palsu_dan_kedaluwarsa_ditolak():
    assert read_token(make_token(1, "a")) == 1
    assert read_token(make_token(1, "a") + "x") is None
    assert read_token(make_token(1, "a", age=-1)) is None


def test_daftar_dan_masuk(client):
    assert client.post("/api/auth/register", json=ACCOUNT).status_code == 201
    assert client.post("/api/auth/register", json=ACCOUNT).status_code == 409
    assert client.post("/api/auth/login", json=ACCOUNT).status_code == 200
    wrong = {**ACCOUNT, "password": "password-salah"}
    assert client.post("/api/auth/login", json=wrong).status_code == 401


def test_tanpa_login_ditolak(client):
    del client.headers["Authorization"]
    for path in ("/api/bills", "/api/reports/summary", "/api/reports/csv", "/api/bills/1/receipt"):
        assert client.get(path).status_code == 401


def test_tagihan_orang_lain_tidak_bisa_diakses(client):
    bill_id = client.post("/api/bills", json=BILL).json()["id"]
    token = client.post("/api/auth/register", json=ACCOUNT).json()["token"]
    client.headers["Authorization"] = f"Bearer {token}"
    url = f"/api/bills/{bill_id}"
    assert client.get("/api/bills").json() == []
    assert client.get(url).status_code == 404
    assert client.put(url, json=BILL).status_code == 404
    assert client.delete(url).status_code == 404
    assert client.get(url + "/receipt").status_code == 404
    assert client.post(url + "/evaluate?receipt_total=1").status_code == 404
