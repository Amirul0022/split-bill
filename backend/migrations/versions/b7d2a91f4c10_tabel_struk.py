"""tabel file struk

Revision ID: b7d2a91f4c10
Revises: 6c40c6c6004c
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.mysql import MEDIUMBLOB

revision: str = "b7d2a91f4c10"
down_revision: Union[str, Sequence[str], None] = "6c40c6c6004c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # bisa sudah dibuat otomatis saat aplikasi menyala
    if sa.inspect(op.get_bind()).has_table("receipt_files"):
        return
    op.create_table(
        "receipt_files",
        sa.Column("bill_id", sa.Integer(), nullable=False),
        sa.Column("filename", sa.String(length=255), nullable=False),
        sa.Column("mime_type", sa.String(length=50), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("content", sa.LargeBinary().with_variant(MEDIUMBLOB(), "mysql"), nullable=False),
        sa.Column("uploaded_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["bill_id"], ["bills.id"]),
        sa.PrimaryKeyConstraint("bill_id"),
    )


def downgrade() -> None:
    op.drop_table("receipt_files")
