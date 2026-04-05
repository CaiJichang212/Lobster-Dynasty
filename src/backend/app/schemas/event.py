from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class EventOptionSchema(BaseModel):
    label: str
    description: Optional[str] = None
    effects: Optional[dict] = None


class GameEventBase(BaseModel):
    title: str
    description: str
    event_type: str
    options: Optional[list[EventOptionSchema]] = None
    icon: Optional[str] = None


class GameEventCreate(GameEventBase):
    id: str
    game_state_id: Optional[int] = None


class GameEventResponse(GameEventBase):
    id: str
    game_state_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


class BuildingBase(BaseModel):
    name: str
    description: str
    effect: Optional[str] = None
    unlock_cond: Optional[str] = None
    level: int = 1
    max_level: int = 5
    base_cost: Optional[dict] = None
    icon: Optional[str] = None
    unlocked: bool = False


class BuildingCreate(BuildingBase):
    id: str
    game_state_id: Optional[int] = None


class BuildingResponse(BuildingBase):
    id: str
    game_state_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


class MemorialRecordBase(BaseModel):
    task_title: str
    grade: str
    score: int = 0
    gold_change: int = 0
    prestige_change: int = 0
    summary: Optional[str] = None
    phase: Optional[str] = None


class MemorialRecordCreate(MemorialRecordBase):
    id: str
    game_state_id: Optional[int] = None


class MemorialRecordResponse(MemorialRecordBase):
    id: str
    timestamp: datetime
    game_state_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)
