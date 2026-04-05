from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.event import Building
from app.models.game_state import GameState
from app.schemas.event import BuildingResponse

router = APIRouter(prefix="/buildings", tags=["建筑"])


@router.get("", response_model=list[BuildingResponse])
def get_buildings(
    game_state_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Building)
    if game_state_id:
        query = query.filter(Building.game_state_id == game_state_id)
    buildings = query.all()
    return buildings


@router.post("/{building_id}/upgrade", response_model=BuildingResponse)
def upgrade_building(
    building_id: str,
    game_state_id: int,
    db: Session = Depends(get_db)
):
    building = db.query(Building).filter(Building.id == building_id).first()
    if not building:
        raise HTTPException(status_code=404, detail="建筑不存在")

    if not building.unlocked:
        raise HTTPException(status_code=400, detail="建筑尚未解锁")

    if building.level >= building.max_level:
        raise HTTPException(status_code=400, detail="建筑已达最高等级")

    game_state = db.query(GameState).filter(GameState.id == game_state_id).first()
    if not game_state:
        raise HTTPException(status_code=404, detail="游戏状态不存在")

    upgrade_cost = _calculate_upgrade_cost(building)

    if not _check_resources(game_state, upgrade_cost):
        raise HTTPException(status_code=400, detail="资源不足")

    _deduct_resources(game_state, upgrade_cost)

    building.level += 1

    db.commit()
    db.refresh(building)

    return building


def _calculate_upgrade_cost(building: Building) -> dict:
    base_cost = building.base_cost or {}
    multiplier = building.level

    upgrade_cost = {}
    for resource, amount in base_cost.items():
        upgrade_cost[resource] = amount * multiplier

    return upgrade_cost


def _check_resources(game_state: GameState, cost: dict) -> bool:
    resource_mapping = {
        "gold": game_state.gold,
        "decree": game_state.decree,
        "prestige": game_state.prestige,
        "tech": game_state.tech,
        "supply": game_state.supply,
        "stability": game_state.stability,
    }

    for resource, amount in cost.items():
        if resource in resource_mapping:
            if resource_mapping[resource] < amount:
                return False

    return True


def _deduct_resources(game_state: GameState, cost: dict):
    for resource, amount in cost.items():
        if resource == "gold":
            game_state.gold -= amount
        elif resource == "decree":
            game_state.decree -= amount
        elif resource == "prestige":
            game_state.prestige -= amount
        elif resource == "tech":
            game_state.tech -= amount
        elif resource == "supply":
            game_state.supply -= amount
        elif resource == "stability":
            game_state.stability -= amount
