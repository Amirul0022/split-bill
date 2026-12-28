from abc import ABC, abstractmethod


class IBillRepository(ABC):
    """Kontrak penyimpanan tagihan yang dipakai BillService."""
    @abstractmethod
    def list(self): ...

    @abstractmethod
    def get(self, bill_id): ...

    @abstractmethod
    def save(self, data, bill=None): ...

    @abstractmethod
    def delete(self, bill): ...
