from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.event import GameEvent
from app.models.game_state import GameState
from app.schemas.event import GameEventResponse
from app.schemas.game import GameStateResponse
from app.services.event_service import EventService

router = APIRouter(prefix="/events", tags=["事件"])


class HandleEventRequest(BaseModel):
    event_id: str
    option_index: int
    game_state_id: Optional[int] = None


@router.get("", response_model=list[GameEventResponse])
def get_events(
    game_state_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(GameEvent)
    if game_state_id:
        query = query.filter(GameEvent.game_state_id == game_state_id)
    events = query.all()
    return events


@router.post("/handle", response_model=GameStateResponse)
def handle_event(
    request: HandleEventRequest,
    db: Session = Depends(get_db)
):
    event = db.query(GameEvent).filter(GameEvent.id == request.event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")

    if not event.options or request.option_index >= len(event.options):
        raise HTTPException(status_code=400, detail="无效的选项索引")

    game_state = None
    if request.game_state_id:
        game_state = db.query(GameState).filter(GameState.id == request.game_state_id).first()
        if not game_state:
            raise HTTPException(status_code=404, detail="游戏状态不存在")

    event_service = EventService(db)
    game_state = event_service.apply_event_effects(event, request.option_index, game_state)

    return game_state


@router.get("/active", response_model=list[GameEventResponse])
def get_active_events(
    game_state_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(GameEvent)
    if game_state_id:
        query = query.filter(GameEvent.game_state_id == game_state_id)

    events = query.all()

    event_service = EventService(db)
    active_events = event_service.check_event_triggers(events, game_state_id)

    return active_events
