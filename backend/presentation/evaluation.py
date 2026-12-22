from fastapi import APIRouter, Depends, Query
from ai_evaluator.evaluators import MockAIEvaluator, SimulatedRemoteEvaluator
from ai_evaluator.service import EvaluationService
from business_logic.bill_service import BillService
from presentation.routes import get_service

router = APIRouter(prefix="/api/bills", tags=["evaluation"])

@router.post("/{bill_id}/evaluate")
def evaluate_bill(bill_id: int,
                  receipt_total: int = Query(gt=0),
                  simulate_failures: int = Query(default=0, ge=0, le=10),
                  bills: BillService = Depends(get_service)):
    bill_total = bills.detail(bill_id)["total"]
    service = EvaluationService(SimulatedRemoteEvaluator(simulate_failures), MockAIEvaluator())
    return service.evaluate(bill_total, receipt_total)
