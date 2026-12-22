from fastapi import FastAPI
from sqlalchemy import text
from data_access.database import engine

app = FastAPI(title="Split Bill API")

@app.get("/health")
def health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok", "database": "terhubung"}
