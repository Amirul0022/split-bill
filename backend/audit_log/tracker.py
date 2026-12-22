from abc import ABC, abstractmethod
from collections import Counter, defaultdict, namedtuple

LogEntry = namedtuple("LogEntry", ["ip_address", "endpoint", "status_code"])

class ILogTracker(ABC):
    @abstractmethod
    def record_log(self, entry: LogEntry):
        """Catat satu aktivitas."""

    @abstractmethod
    def get_frequency_by_status(self):
        """Jumlah request per status code."""

class MemoryLogTracker(ILogTracker):
    def __init__(self):
        self.total = 0
        self.status_count = Counter()
        self.endpoints = defaultdict(list)
        self.unique_ips = set()

    def record_log(self, entry: LogEntry):
        self.total += 1
        self.status_count[entry.status_code] += 1
        self.endpoints[entry.status_code].append(entry.endpoint)
        self.unique_ips.add(entry.ip_address)

    def get_frequency_by_status(self):
        return dict(self.status_count)
