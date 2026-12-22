from abc import ABC, abstractmethod
from ai_evaluator.schemas import GradingSummary

class IAIEvaluator(ABC):
    @abstractmethod
    def evaluate(self, bill_total: int, receipt_total: int):
        """Nilai kecocokan total tagihan dengan total di struk."""

class MockAIEvaluator(IAIEvaluator):
    def evaluate(self, bill_total, receipt_total):
        difference = abs(bill_total - receipt_total)
        score = round(max(0.0, 1 - difference / receipt_total), 4)
        if difference == 0:
            grade = "A"
        elif score >= 0.95:
            grade = "B"
        elif score >= 0.80:
            grade = "C"
        else:
            grade = "D"
        return GradingSummary(grade=grade, similarity_score=score,
                              notes=f"Selisih dengan struk: Rp{difference}")

class SimulatedRemoteEvaluator(IAIEvaluator):
    """Meniru layanan AI luar yang bisa gagal sementara."""
    def __init__(self, failures=0):
        self.failures = failures

    def evaluate(self, bill_total, receipt_total):
        if self.failures > 0:
            self.failures -= 1
            raise ConnectionError("Layanan AI tidak merespons")
        return MockAIEvaluator().evaluate(bill_total, receipt_total)
