from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict


class WSMessage(BaseModel):
    type: str
    data: Optional[dict[str, Any]] = None
    timestamp: datetime = datetime.utcnow()


class WSGameStateUpdate(BaseModel):
    game_state: dict[str, Any]
    changes: Optional[dict[str, Any]] = None


class WSTaskProgress(BaseModel):
    task_id: str
    phase: str
    progress: float
    message: Optional[str] = None


class WSEventNotification(BaseModel):
    event_id: str
    title: str
    description: str
    event_type: Optional[str] = None
    icon: Optional[str] = None


class WSResourceChange(BaseModel):
    gold: Optional[int] = None
    decree: Optional[int] = None
    prestige: Optional[int] = None
    tech: Optional[int] = None
    supply: Optional[int] = None
    stability: Optional[int] = None
    reason: Optional[str] = None


class WSError(BaseModel):
    code: str
    message: str
    details: Optional[dict[str, Any]] = None


class WSPong(BaseModel):
    timestamp: datetime = datetime.utcnow()
