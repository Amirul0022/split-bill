# Class Diagram Backend

## Tagihan dan laporan

```mermaid
classDiagram
    class BillService {
        +list()
        +create(data)
        +update(bill_id, data)
        +delete(bill_id)
        +detail(bill_id, method)
    }
    class BillRepository {
        +list()
        +get(bill_id)
        +save(data, bill)
        +delete(bill)
    }
    class SplitService {
        +calculate(members, items, tax, discount)
        +transfers(totals, payer)
    }
    class IChargeStrategy {
        <<interface>>
        +split(charge, subtotals)
    }
    class ISummaryReport {
        <<interface>>
        +summarize(bills)
    }
    class IExportReport {
        <<interface>>
        +export(bills)
    }
    BillService --> BillRepository
    BillService ..> SplitService
    SplitService --> IChargeStrategy
    IChargeStrategy <|.. ProportionalCharge
    IChargeStrategy <|.. EqualCharge
    ISummaryReport <|.. DashboardReport
    IExportReport <|.. CsvReport
```

## Evaluator dan audit log

```mermaid
classDiagram
    class EvaluationService {
        +evaluate(bill_total, receipt_total)
    }
    class IAIEvaluator {
        <<interface>>
        +evaluate(bill_total, receipt_total)
    }
    class ILogTracker {
        <<interface>>
        +record_log(entry)
        +get_frequency_by_status()
    }
    class AuditRepository {
        +save(entry)
        +latest(limit)
    }
    EvaluationService --> IAIEvaluator : utama dan cadangan
    IAIEvaluator <|.. MockAIEvaluator
    IAIEvaluator <|.. SimulatedRemoteEvaluator
    SimulatedRemoteEvaluator ..> MockAIEvaluator
    EvaluationService ..> GradingSummary
    ILogTracker <|.. MemoryLogTracker
```
