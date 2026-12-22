from ai_evaluator.evaluators import IAIEvaluator
from ai_evaluator.schemas import GradingSummary
from retry_fallback.retry import call_with_fallback

class EvaluationService:
    def __init__(self, evaluator: IAIEvaluator, backup: IAIEvaluator, sleep=None):
        self.evaluator = evaluator
        self.backup = backup
        self.options = {"sleep": sleep} if sleep else {}

    def evaluate(self, bill_total, receipt_total):
        def run(evaluator):
            result = evaluator.evaluate(bill_total, receipt_total)
            return GradingSummary.model_validate(result, from_attributes=True)

        result, from_fallback = call_with_fallback(
            "ai_evaluator", lambda: run(self.evaluator), lambda: run(self.backup),
            **self.options)
        return {**result.model_dump(), "source": "fallback" if from_fallback else "primary"}
