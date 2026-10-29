from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class AuditEventOut(BaseModel):
    id: str
    entity_type: str
    entity_id: str
    action: str
    actor: str
    details_json: str
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


class NotificationEventOut(BaseModel):
    id: str
    title: str
    message: str
    severity: str
    category: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

