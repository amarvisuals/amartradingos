from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel


class MT5StatusResponse(BaseModel):
    mt5_package_installed: bool
    mt5_enabled: bool
    mt5_read_only: bool
    live_execution_enabled: bool
    terminal_connected: bool
    terminal_build: Optional[int] = None
    terminal_path: Optional[str] = None
    connected_server: Optional[str] = None
    connected_login_masked: Optional[str] = None
    account_currency: Optional[str] = None
    last_ping_at: Optional[datetime] = None
    last_sync_at: Optional[datetime] = None
    last_sync_duration_ms: int = 0
    last_error: Optional[str] = None
    security_notice: str = "READ-ONLY MODE ACTIVE. LIVE EXECUTION PERMANENTLY DISABLED."


class MT5SyncRequest(BaseModel):
    account_id: str
    target_server: Optional[str] = None
    target_login: Optional[str] = None
    force_verify: bool = True


class MT5SyncResponse(BaseModel):
    success: bool
    account_id: str
    server: str
    login_masked: str
    deals_synced: int
    orders_synced: int
    snapshots_created: int
    duration_ms: int
    message: str

