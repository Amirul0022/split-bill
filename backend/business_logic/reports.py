import csv
import io
from abc import ABC, abstractmethod

class ISummaryReport(ABC):
    @abstractmethod
    def summarize(self, bills):
        """Ringkasan untuk dashboard."""

class IExportReport(ABC):
    @abstractmethod
    def export(self, bills):
        """Laporan dalam bentuk file."""

class DashboardReport(ISummaryReport):
    def summarize(self, bills):
        members = {}
        for bill in bills:
            for name, amount in bill["totals"].items():
                members[name] = members.get(name, 0) + amount
        total = sum(b["total"] for b in bills)
        return {"bill_count": len(bills), "total": total,
                "average": total // len(bills) if bills else 0,
                "highest": max((b["total"] for b in bills), default=0),
                "members": members,
                "bills": [{"id": b["id"], "title": b["title"], "payer": b["payer"],
                           "total": b["total"]} for b in bills]}

class CsvReport(IExportReport):
    def export(self, bills):
        def safe(text):
            # cegah teks dianggap rumus oleh Excel
            return "'" + text if text.startswith(("=", "+", "-", "@")) else text

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["tagihan", "pembayar", "anggota", "bagian"])
        for bill in bills:
            for name, amount in bill["totals"].items():
                writer.writerow([safe(bill["title"]), safe(bill["payer"]), safe(name), amount])
        return output.getvalue()
