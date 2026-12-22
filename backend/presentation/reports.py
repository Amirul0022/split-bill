from fastapi import APIRouter, Depends
from fastapi.responses import Response
from business_logic.bill_service import BillService
from business_logic.reports import CsvReport, DashboardReport
from presentation.routes import get_service

router = APIRouter(prefix="/api/reports", tags=["reports"])

def all_bills(service):
    return [service.detail(row["id"]) for row in service.list()]

@router.get("/summary")
def summary(service: BillService = Depends(get_service)):
    return DashboardReport().summarize(all_bills(service))

@router.get("/csv")
def export_csv(service: BillService = Depends(get_service)):
    return Response(CsvReport().export(all_bills(service)), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=laporan.csv"})
