from typing import Optional

from pydantic import BaseModel, ConfigDict


class TaskPlanStepSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str
    steps: list[str]
    gold_cost: int
    supply_cost: int
    risk_note: str
    estimated_time: int


class TaskBase(BaseModel):
    title: str
    description: str
    priority: str = "normal"
    complexity: int = 1
    risk_level: int = 1
    time_limit: str = "normal"
    required_depts: Optional[list[str]] = None
    gold_reward: int = 0
    prestige_reward: int = 0
    exp_reward: int = 0
    duration: int = 0


class TaskCreate(TaskBase):
    id: str
    game_state_id: Optional[int] = None


class TaskUpdate(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    complexity: Optional[int] = None
    risk_level: Optional[int] = None
    time_limit: Optional[str] = None
    required_depts: Optional[list[str]] = None
    gold_reward: Optional[int] = None
    prestige_reward: Optional[int] = None
    exp_reward: Optional[int] = None
    duration: Optional[int] = None
    phase: Optional[str] = None
    plans: Optional[list[dict]] = None
    review_comment: Optional[str] = None
    grade: Optional[str] = None
    score: Optional[int] = None
    time_remaining: Optional[int] = None
    game_state_id: Optional[int] = None
    planning_official_id: Optional[str] = None
    review_official_id: Optional[str] = None
    execution_official_id: Optional[str] = None


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str
    priority: str
    complexity: int
    risk_level: int
    time_limit: str
    required_depts: Optional[list[str]] = None
    gold_reward: int
    prestige_reward: int
    exp_reward: int
    duration: int
    phase: str
    plans: Optional[list[dict]] = None
    review_comment: Optional[str] = None
    grade: Optional[str] = None
    score: Optional[int] = None
    time_remaining: Optional[int] = None
    game_state_id: Optional[int] = None
    planning_official_id: Optional[str] = None
    review_official_id: Optional[str] = None
    execution_official_id: Optional[str] = None
