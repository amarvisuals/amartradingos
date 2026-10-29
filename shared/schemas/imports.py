from datetime import datetime
from decimal import Decimal
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


class ImportRowPreview(BaseModel):
    row_index: int
    ticket: str
    time: str
    deal_type: str
    volume: Decimal
    symbol: Optional[str] = None
    price: Decimal
    commission: Decimal
    swap: Decimal
    profit: Decimal
    comment: Optional[str] = None
    is_valid: bool
    is_duplicate: bool
    is_balance_operation: bool
    validation_error: Optional[str] = None


class ImportPreviewResponse(BaseModel):
    import_id: str
    account_id: str
    filename: str
    file_hash_sha256: str
    detected_server: Optional[str] = None
    detected_login: Optional[str] = None
    account_matched: bool
    warning_message: Optional[str] = None
    total_rows: int
    valid_rows: int
    duplicate_rows: int
    rejected_rows: int
    trading_deals_count: int
    balance_operations_count: int
    sample_preview: List[ImportRowPreview]
    net_pnl_preview: Decimal
    net_deposit_preview: Decimal


class ImportCommitRequest(BaseModel):
    confirm_account_override: bool = False
    notes: Optional[str] = None


class ImportCommitResponse(BaseModel):
    import_id: str
    status: str
    deals_inserted: int
    ledger_entries_inserted: int
    duplicate_deals_skipped: int
    reconstructed_positions_created: int
    message: str


class ImportBatchOut(BaseModel):
    id: str
    account_id: str
    filename: str
    file_hash_sha256: str
    detected_account_server: Optional[str]
    detected_account_login: Optional[str]
    date_range_start: Optional[datetime]
    date_range_end: Optional[datetime]
    total_rows: int
    accepted_rows: int
    duplicate_rows: int
    rejected_rows: int
    status: str
    summary: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

