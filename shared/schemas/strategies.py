from datetime import datetime
from decimal import Decimal
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


class StrategyVersionOut(BaseModel):
    id: str
    strategy_id: str
    version_number: int
    parameters_json: str
    entry_rules: Optional[str]
    exit_rules: Optional[str]
    risk_rules: Optional[str]
    is_locked: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StrategyCreate(BaseModel):
    name: str
    description: Optional[str] = None
    parameters_json: Optional[str] = "{}"
    entry_rules: Optional[str] = None
    exit_rules: Optional[str] = None
    risk_rules: Optional[str] = None


class StrategyOut(BaseModel):
    id: str
    name: str
    description: Optional[str]
    current_version_number: int
    is_active: bool
    versions: List[StrategyVersionOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BotAssignmentCreate(BaseModel):
    account_id: str
    strategy_id: str
    label: str
    notes: Optional[str] = None


class BotAssignmentOut(BaseModel):
    id: str
    account_id: str
    strategy_id: str
    label: str
    notes: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

