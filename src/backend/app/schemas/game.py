from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class ResourceUpdate(BaseModel):
    gold: Optional[int] = Field(default=None, ge=0)
    decree: Optional[int] = Field(default=None, ge=0)
    prestige: Optional[int] = Field(default=None, ge=0)
    tech: Optional[int] = Field(default=None, ge=0)
    supply: Optional[int] = Field(default=None, ge=0)
    stability: Optional[int] = Field(default=None, ge=0, le=100)


class ResourceSchema(BaseModel):
    gold: int
    decree: int
    max_decree: int
    prestige: int
    tech: int
    supply: int
    stability: int
    day: int
    season: str
    hour: str


class GameStateCreate(BaseModel):
    gold: Optional[int] = None
    decree: Optional[int] = None
    max_decree: Optional[int] = None
    prestige: Optional[int] = None
    tech: Optional[int] = None
    supply: Optional[int] = None
    stability: Optional[int] = None
    day: Optional[int] = None
    season: Optional[str] = None
    hour: Optional[str] = None
    chapter: Optional[int] = None
    completed_task_count: Optional[int] = None
    game_phase: Optional[str] = None


class GameStateUpdate(BaseModel):
    gold: Optional[int] = None
    decree: Optional[int] = None
    max_decree: Optional[int] = None
    prestige: Optional[int] = None
    tech: Optional[int] = None
    supply: Optional[int] = None
    stability: Optional[int] = None
    day: Optional[int] = None
    season: Optional[str] = None
    hour: Optional[str] = None
    chapter: Optional[int] = None
    completed_task_count: Optional[int] = None
    game_phase: Optional[str] = None


class GameStateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    gold: int
    decree: int
    max_decree: int
    prestige: int
    tech: int
    supply: int
    stability: int
    day: int
    season: str
    hour: str
    chapter: int
    completed_task_count: int
    game_phase: str
