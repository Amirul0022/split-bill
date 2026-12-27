import os

# database khusus tes, supaya data asli tidak tersentuh
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL", "sqlite:///./test.db")

os.environ["SECRET_TOKEN"] = "rahasia-khusus-tes-1234567890"

import pytest
from fastapi.testclient import TestClient
from data_access.database import Base, engine
from main import app

@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    client = TestClient(app)
    account = {"username": "tester", "password": "password-tes"}
    token = client.post("/api/auth/register", json=account).json()["token"]
    client.headers["Authorization"] = f"Bearer {token}"
    return client
