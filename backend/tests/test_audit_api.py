def test_audit_tanpa_kunci_ditolak(client, monkeypatch):
    monkeypatch.delenv("AUDIT_KEY", raising=False)
    assert client.get("/api/audit").status_code == 404

def test_audit_kunci_salah_ditolak(client, monkeypatch):
    monkeypatch.setenv("AUDIT_KEY", "kunci-tes")
    response = client.get("/api/audit", headers={"X-Audit-Key": "salah"})
    assert response.status_code == 404

def test_audit_kunci_benar(client, monkeypatch):
    monkeypatch.setenv("AUDIT_KEY", "kunci-tes")
    response = client.get("/api/audit", headers={"X-Audit-Key": "kunci-tes"})
    assert response.status_code == 200
    assert "total_request" in response.json()
