from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class AuditEventOut(BaseModel):
    id: str
    entity_type: str
    entity_id: str
    action: str
    actor: str
    details_json: str
    timestamp: datetime

    class Config:
        from_attributes = True


class NotificationEventOut(BaseModel):
    id: str
    title: str
    message: str
    severity: str
    category: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

