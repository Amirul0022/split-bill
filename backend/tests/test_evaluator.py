import pytest
from pydantic import ValidationError
from ai_evaluator.evaluators import IAIEvaluator, MockAIEvaluator, SimulatedRemoteEvaluator
from ai_evaluator.schemas import GradingSummary
from ai_evaluator.service import EvaluationService
from retry_fallback import logger

@pytest.fixture(autouse=True)
def temp_log(tmp_path, monkeypatch):
    monkeypatch.setattr(logger, "LOG_FILE", tmp_path / "service.log")

@pytest.mark.parametrize("failures, source, delays", [
    (0, "primary", []),
    (2, "primary", [1, 2]),
    (10, "fallback", [1, 2, 4]),
])
def test_retry_and_fallback(failures, source, delays):
    waited = []
    service = EvaluationService(SimulatedRemoteEvaluator(failures), MockAIEvaluator(),
                                sleep=waited.append)
    result = service.evaluate(35200, 35200)
    assert (result["grade"], result["source"], waited) == ("A", source, delays)

def test_invalid_schema():
    with pytest.raises(ValidationError):
        GradingSummary(grade="E", similarity_score=2, notes="x")

def test_invalid_output_uses_fallback():
    class BrokenEvaluator(IAIEvaluator):
        def evaluate(self, bill_total, receipt_total):
            return {"grade": "Z"}

    result = EvaluationService(BrokenEvaluator(), MockAIEvaluator()).evaluate(100, 100)
    assert result["source"] == "fallback"
