from fastapi.responses import JSONResponse
from business_logic.exceptions import BusinessRuleError, NotFoundError

def register_handlers(app):
    @app.exception_handler(BusinessRuleError)
    def business_error(request, exc):
        return JSONResponse(status_code=400, content={"error": str(exc)})

    @app.exception_handler(NotFoundError)
    def not_found(request, exc):
        return JSONResponse(status_code=404, content={"error": str(exc)})

    @app.exception_handler(Exception)
    def system_error(request, exc):
        return JSONResponse(status_code=500, content={"error": "Terjadi kesalahan sistem"})
