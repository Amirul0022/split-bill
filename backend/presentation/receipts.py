from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse, Response
from data_access.receipt_repository import ReceiptRepository
from presentation.auth import current_user

router = APIRouter(prefix="/api/bills", tags=["receipts"])
repository = ReceiptRepository()
UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads"
MAX_SIZE = 2 * 1024 * 1024
TYPES = {".jpg": "image/jpeg", ".png": "image/png"}

@router.post("/{bill_id}/receipt")
def upload_receipt(bill_id: int, file: UploadFile = File(...),
                   user_id: int = Depends(current_user)):
    found, old = repository.get_filename(bill_id, user_id)
    if not found:
        raise HTTPException(404, "Tagihan tidak ditemukan")
    content = file.file.read(MAX_SIZE + 1)
    if len(content) > MAX_SIZE:
        raise HTTPException(400, "Ukuran foto maksimal 2 MB")
    if content.startswith(b"\xff\xd8\xff"):
        extension = ".jpg"
    elif content.startswith(b"\x89PNG"):
        extension = ".png"
    else:
        raise HTTPException(400, "File harus berupa JPG atau PNG")
    UPLOAD_DIR.mkdir(exist_ok=True)
    filename = uuid4().hex + extension
    (UPLOAD_DIR / filename).write_bytes(content)
    repository.set_filename(bill_id, filename)
    repository.save_content(bill_id, filename, TYPES[extension], content)
    if old:
        (UPLOAD_DIR / old).unlink(missing_ok=True)
    return {"message": "Struk tersimpan"}

@router.get("/{bill_id}/receipt")
def get_receipt(bill_id: int, user_id: int = Depends(current_user)):
    _, filename = repository.get_filename(bill_id, user_id)
    if not filename:
        raise HTTPException(404, "Belum ada struk")
    stored = repository.get_content(bill_id)
    path = UPLOAD_DIR / filename
    if path.exists():
        # struk lama yang baru ada di folder ikut disalin ke database
        if stored is None or stored[2] != filename:
            repository.save_content(bill_id, filename, TYPES[path.suffix], path.read_bytes())
        return FileResponse(path)
    if stored is None:
        raise HTTPException(404, "Belum ada struk")
    return Response(stored[0], media_type=stored[1])
