import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.task import Task
from app.models.game_state import GameState
from app.models.official import Official
from app.models.event import MemorialRecord
from app.schemas.task import TaskResponse
from app.services.task_service import TaskService

router = APIRouter(prefix="/api/task", tags=["任务"])


class IssueEdictRequest(BaseModel):
    edict_text: str
    game_state_id: int


class SubmitPlanRequest(BaseModel):
    task_id: str
    plan_index: int
    official_id: str


class ApproveReviewRequest(BaseModel):
    task_id: str
    official_id: str


class RejectReviewRequest(BaseModel):
    task_id: str


class StartExecutionRequest(BaseModel):
    task_id: str
    official_id: str


class CompleteTaskRequest(BaseModel):
    task_id: str


@router.post("/issue-edict", response_model=TaskResponse)
def issue_edict(request: IssueEdictRequest, db: Session = Depends(get_db)):
    game_state = db.query(GameState).filter(GameState.id == request.game_state_id).first()
    if not game_state:
        raise HTTPException(status_code=404, detail="游戏状态不存在")

    if game_state.decree <= 0:
        raise HTTPException(status_code=400, detail="政令值不足")

    game_state.decree -= 1

    task_id = f"task_{uuid.uuid4().hex[:8]}"
    task = Task(
        id=task_id,
        title=f"圣旨: {request.edict_text[:20]}...",
        description=request.edict_text,
        priority="normal",
        complexity=1,
        risk_level=1,
        time_limit="normal",
        phase="planning",
        game_state_id=request.game_state_id,
    )

    mock_plans = TaskService.generate_mock_plans(request.edict_text)
    task.plans = mock_plans

    db.add(task)
    db.commit()
    db.refresh(task)

    return TaskResponse.model_validate(task)


@router.post("/submit-plan", response_model=TaskResponse)
def submit_plan(request: SubmitPlanRequest, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == request.task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    if task.phase != "planning":
        raise HTTPException(status_code=400, detail="任务不在规划阶段")

    official = db.query(Official).filter(Official.id == request.official_id).first()
    if not official:
        raise HTTPException(status_code=404, detail="官员不存在")

    if not task.plans or request.plan_index >= len(task.plans):
        raise HTTPException(status_code=400, detail="无效的方案索引")

    selected_plan = task.plans[request.plan_index]
    game_state = db.query(GameState).filter(GameState.id == task.game_state_id).first()

    if not game_state:
        raise HTTPException(status_code=404, detail="游戏状态不存在")

    if game_state.gold < selected_plan.get("gold_cost", 0):
        raise HTTPException(status_code=400, detail="金币不足")

    if game_state.supply < selected_plan.get("supply_cost", 0):
        raise HTTPException(status_code=400, detail="粮饷不足")

    game_state.gold -= selected_plan.get("gold_cost", 0)
    game_state.supply -= selected_plan.get("supply_cost", 0)

    task.phase = "review"
    task.planning_official_id = request.official_id
    task.duration = selected_plan.get("estimated_time", 3)

    db.commit()
    db.refresh(task)

    return TaskResponse.model_validate(task)


@router.post("/approve-review", response_model=TaskResponse)
def approve_review(request: ApproveReviewRequest, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == request.task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    if task.phase != "review":
        raise HTTPException(status_code=400, detail="任务不在审议阶段")

    official = db.query(Official).filter(Official.id == request.official_id).first()
    if not official:
        raise HTTPException(status_code=404, detail="官员不存在")

    task.phase = "executing"
    task.review_official_id = request.official_id

    db.commit()
    db.refresh(task)

    return TaskResponse.model_validate(task)


@router.post("/reject-review", response_model=TaskResponse)
def reject_review(request: RejectReviewRequest, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == request.task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    if task.phase != "review":
        raise HTTPException(status_code=400, detail="任务不在审议阶段")

    game_state = db.query(GameState).filter(GameState.id == task.game_state_id).first()
    if not game_state:
        raise HTTPException(status_code=404, detail="游戏状态不存在")

    task.phase = "planning"
    game_state.stability = max(0, game_state.stability - 1)

    db.commit()
    db.refresh(task)

    return TaskResponse.model_validate(task)


@router.post("/start-execution", response_model=TaskResponse)
def start_execution(request: StartExecutionRequest, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == request.task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    if task.phase != "executing":
        raise HTTPException(status_code=400, detail="任务不在执行阶段")

    official = db.query(Official).filter(Official.id == request.official_id).first()
    if not official:
        raise HTTPException(status_code=404, detail="官员不存在")

    if official.busy:
        raise HTTPException(status_code=400, detail="官员正在忙碌中")

    official.busy = True
    task.execution_official_id = request.official_id
    task.time_remaining = task.duration

    db.commit()
    db.refresh(task)

    return TaskResponse.model_validate(task)


@router.post("/complete", response_model=TaskResponse)
def complete_task(request: CompleteTaskRequest, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == request.task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    if task.phase != "executing":
        raise HTTPException(status_code=400, detail="任务不在执行阶段")

    game_state = db.query(GameState).filter(GameState.id == task.game_state_id).first()
    if not game_state:
        raise HTTPException(status_code=404, detail="游戏状态不存在")

    official = None
    if task.execution_official_id:
        official = db.query(Official).filter(Official.id == task.execution_official_id).first()

    score = TaskService.calculate_task_score(task, official)
    rewards = TaskService.calculate_rewards(task, score)

    task.score = score
    task.grade = TaskService.calculate_grade(score)
    task.phase = "completed"

    game_state.gold += rewards["gold"]
    game_state.prestige += rewards["prestige"]
    game_state.completed_task_count += 1

    if official:
        official.exp += rewards["exp"]
        official.busy = False
        while official.exp >= official.max_exp:
            official.exp -= official.max_exp
            official.level += 1
            official.max_exp = int(official.max_exp * 1.5)

    memorial = MemorialRecord(
        id=f"memorial_{uuid.uuid4().hex[:8]}",
        task_title=task.title,
        grade=task.grade,
        score=task.score,
        gold_change=rewards["gold"],
        prestige_change=rewards["prestige"],
        summary=TaskService.generate_memorial(task, score, rewards),
        phase="completed",
        game_state_id=task.game_state_id,
    )
    db.add(memorial)

    db.commit()
    db.refresh(task)

    return TaskResponse.model_validate(task)
