from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, LargeBinary
from sqlalchemy.dialects.mysql import MEDIUMBLOB
from sqlalchemy.orm import relationship
from data_access.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

class Bill(Base):
    __tablename__ = "bills"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(100), nullable=False)
    tax = Column(Integer, default=0, nullable=False)
    discount = Column(Integer, default=0, nullable=False)
    receipt_image = Column(String(255))
    created_at = Column(DateTime, default=datetime.now)
    members = relationship("BillMember", cascade="all, delete-orphan")
    items = relationship("Item", cascade="all, delete-orphan")
    receipt_file = relationship("ReceiptFile", cascade="all, delete-orphan", uselist=False)

class BillMember(Base):
    __tablename__ = "bill_members"
    id = Column(Integer, primary_key=True)
    bill_id = Column(Integer, ForeignKey("bills.id"), nullable=False)
    name = Column(String(50), nullable=False)
    is_payer = Column(Boolean, default=False, nullable=False)
    is_paid = Column(Boolean, default=False, nullable=False)

class Item(Base):
    __tablename__ = "items"
    id = Column(Integer, primary_key=True)
    bill_id = Column(Integer, ForeignKey("bills.id"), nullable=False)
    name = Column(String(100), nullable=False)
    price = Column(Integer, nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    assignments = relationship("ItemAssignment", cascade="all, delete-orphan")

class ItemAssignment(Base):
    __tablename__ = "item_assignments"
    item_id = Column(Integer, ForeignKey("items.id"), primary_key=True)
    member_id = Column(Integer, ForeignKey("bill_members.id"), primary_key=True)

class ReceiptFile(Base):
    __tablename__ = "receipt_files"
    bill_id = Column(Integer, ForeignKey("bills.id"), primary_key=True)
    filename = Column(String(255), nullable=False)
    mime_type = Column(String(50), nullable=False)
    size = Column(Integer, nullable=False)
    content = Column(LargeBinary().with_variant(MEDIUMBLOB(), "mysql"), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.now, nullable=False)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    ip_address = Column(String(45), nullable=False)
    endpoint = Column(String(255), nullable=False)
    status_code = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.now)
