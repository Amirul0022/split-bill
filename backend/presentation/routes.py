from typing import Literal
from fastapi import APIRouter, Depends
from business_logic.bill_service import BillService
from data_access.database import SessionLocal
from data_access.repository import BillRepository
from presentation.auth import current_user
from presentation.schemas import BillIn

router = APIRouter(prefix="/api/bills", tags=["bills"])

def get_service(user_id: int = Depends(current_user)):
    db = SessionLocal()
    try:
        yield BillService(BillRepository(db, user_id))
    finally:
        db.close()

@router.post("", status_code=201)
def create_bill(body: BillIn, service: BillService = Depends(get_service)):
    return service.create(body.model_dump())

@router.get("")
def list_bills(service: BillService = Depends(get_service)):
    return service.list()

@router.get("/{bill_id}")
def get_bill(bill_id: int, method: Literal["proportional", "equal", "highest"] = "proportional",
             service: BillService = Depends(get_service)):
    return service.detail(bill_id, method)

@router.put("/{bill_id}")
def update_bill(bill_id: int, body: BillIn, service: BillService = Depends(get_service)):
    return service.update(bill_id, body.model_dump())

@router.delete("/{bill_id}", status_code=204)
def delete_bill(bill_id: int, service: BillService = Depends(get_service)):
    service.delete(bill_id)
