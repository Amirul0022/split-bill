from typing import Annotated
from pydantic import BaseModel, Field, StringConstraints, model_validator

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]

class ItemIn(BaseModel):
    name: Name
    price: int = Field(gt=0, le=10_000_000)
    quantity: int = Field(default=1, ge=1, le=100)
    members: list[Name] = Field(min_length=1)

    @model_validator(mode="after")
    def unique_buyers(self):
        if len(set(self.members)) != len(self.members):
            raise ValueError("Pemesan tidak boleh ganda")
        return self

class BillIn(BaseModel):
    title: str = Field(min_length=3, max_length=100)
    payer: Name
    members: list[Name] = Field(min_length=2, max_length=30)
    items: list[ItemIn] = Field(min_length=1, max_length=100)
    tax: int = Field(default=0, ge=0, le=100_000_000)
    discount: int = Field(default=0, ge=0, le=100_000_000)

    @model_validator(mode="after")
    def check_members(self):
        if len({m.lower() for m in self.members}) != len(self.members):
            raise ValueError("Nama anggota tidak boleh sama")
        if self.payer not in self.members:
            raise ValueError("Pembayar harus termasuk anggota")
        return self
