import json
from datetime import datetime
from pathlib import Path

LOG_FILE = Path(__file__).resolve().parents[1] / "logs" / "service.log"

def write_log(service, attempt, status, error=None, fallback=False):
    LOG_FILE.parent.mkdir(exist_ok=True)
    row = {"timestamp": datetime.now().isoformat(timespec="seconds"), "service": service,
           "attempt": attempt, "status": status, "error": error, "fallback_active": fallback}
    with LOG_FILE.open("a", encoding="utf-8") as file:
        file.write(json.dumps(row) + "\n")
