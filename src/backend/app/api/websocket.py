import json
from datetime import datetime
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.game_state import GameState
from app.models.user import User
from app.schemas.websocket import (
    WSError,
    WSEventNotification,
    WSGameStateUpdate,
    WSMessage,
    WSPong,
    WSResourceChange,
    WSTaskProgress,
)

router = APIRouter(tags=["WebSocket"])


class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[int, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: int):
        if user_id in self.active_connections:
            dead_connections = []
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    dead_connections.append(connection)
            for dead in dead_connections:
                self.disconnect(dead, user_id)

    async def broadcast(self, message: dict):
        for user_id in list(self.active_connections.keys()):
            await self.send_personal_message(message, user_id)

    def is_user_connected(self, user_id: int) -> bool:
        return user_id in self.active_connections and len(self.active_connections[user_id]) > 0


manager = ConnectionManager()


def create_ws_message(msg_type: str, data: Optional[dict] = None) -> dict:
    return WSMessage(type=msg_type, data=data).model_dump()


async def notify_task_progress(user_id: int, task_id: str, phase: str, progress: float, message: Optional[str] = None):
    progress_data = WSTaskProgress(
        task_id=task_id,
        phase=phase,
        progress=progress,
        message=message
    ).model_dump()
    await manager.send_personal_message(
        create_ws_message("task_progress", progress_data),
        user_id
    )


async def notify_game_event(user_id: int, event: dict):
    event_data = WSEventNotification(
        event_id=event.get("id", ""),
        title=event.get("title", ""),
        description=event.get("description", ""),
        event_type=event.get("event_type"),
        icon=event.get("icon")
    ).model_dump()
    await manager.send_personal_message(
        create_ws_message("game_event", event_data),
        user_id
    )


async def notify_resource_change(user_id: int, changes: dict, reason: Optional[str] = None):
    resource_data = WSResourceChange(
        gold=changes.get("gold"),
        decree=changes.get("decree"),
        prestige=changes.get("prestige"),
        tech=changes.get("tech"),
        supply=changes.get("supply"),
        stability=changes.get("stability"),
        reason=reason
    ).model_dump()
    await manager.send_personal_message(
        create_ws_message("resource_change", resource_data),
        user_id
    )


async def notify_game_state_update(user_id: int, game_state: dict, changes: Optional[dict] = None):
    state_data = WSGameStateUpdate(
        game_state=game_state,
        changes=changes
    ).model_dump()
    await manager.send_personal_message(
        create_ws_message("game_state_update", state_data),
        user_id
    )


async def get_game_state_dict(db: Session, user_id: int) -> Optional[dict]:
    game_state = db.query(GameState).filter(GameState.user_id == user_id).first()
    if game_state:
        return {
            "id": game_state.id,
            "user_id": game_state.user_id,
            "gold": game_state.gold,
            "decree": game_state.decree,
            "max_decree": game_state.max_decree,
            "prestige": game_state.prestige,
            "tech": game_state.tech,
            "supply": game_state.supply,
            "stability": game_state.stability,
            "day": game_state.day,
            "season": game_state.season,
            "hour": game_state.hour,
            "chapter": game_state.chapter,
            "completed_task_count": game_state.completed_task_count,
            "game_phase": game_state.game_phase,
        }
    return None


@router.websocket("/ws/game/{user_id}")
async def websocket_game_endpoint(
    websocket: WebSocket,
    user_id: int,
    db: Session = Depends(get_db)
):
    await manager.connect(websocket, user_id)
    try:
        game_state = await get_game_state_dict(db, user_id)
        if game_state:
            await websocket.send_json(create_ws_message("game_state", game_state))
        else:
            await websocket.send_json(create_ws_message("error", {
                "code": "NO_GAME_STATE",
                "message": "游戏状态不存在，请先创建新游戏"
            }))

        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                msg_type = message.get("type")
                msg_data = message.get("data", {})

                if msg_type == "get_state":
                    game_state = await get_game_state_dict(db, user_id)
                    if game_state:
                        await websocket.send_json(create_ws_message("game_state", game_state))
                    else:
                        await websocket.send_json(create_ws_message("error", {
                            "code": "NO_GAME_STATE",
                            "message": "游戏状态不存在"
                        }))

                elif msg_type == "advance_day":
                    game_state_model = db.query(GameState).filter(GameState.user_id == user_id).first()
                    if game_state_model:
                        old_day = game_state_model.day
                        old_season = game_state_model.season
                        
                        game_state_model.day += 1
                        
                        if game_state_model.day > 30:
                            game_state_model.day = 1
                            season_map = {"春": "夏", "夏": "秋", "秋": "冬", "冬": "春"}
                            game_state_model.season = season_map.get(game_state_model.season, "春")
                        
                        game_state_model.decree = game_state_model.max_decree
                        db.commit()
                        db.refresh(game_state_model)
                        
                        updated_state = await get_game_state_dict(db, user_id)
                        changes = {
                            "day": {"old": old_day, "new": game_state_model.day},
                            "season": {"old": old_season, "new": game_state_model.season},
                            "decree": {"old": 0, "new": game_state_model.decree}
                        }
                        await websocket.send_json(create_ws_message("game_state_update", {
                            "game_state": updated_state,
                            "changes": changes
                        }))
                    else:
                        await websocket.send_json(create_ws_message("error", {
                            "code": "NO_GAME_STATE",
                            "message": "游戏状态不存在"
                        }))

                elif msg_type == "ping":
                    pong_data = WSPong().model_dump()
                    await websocket.send_json(create_ws_message("pong", pong_data))

                else:
                    await websocket.send_json(create_ws_message("error", {
                        "code": "UNKNOWN_MESSAGE_TYPE",
                        "message": f"未知的消息类型: {msg_type}"
                    }))

            except json.JSONDecodeError:
                await websocket.send_json(create_ws_message("error", {
                    "code": "INVALID_JSON",
                    "message": "无效的JSON格式"
                }))
            except Exception as e:
                await websocket.send_json(create_ws_message("error", {
                    "code": "INTERNAL_ERROR",
                    "message": str(e)
                }))

    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
    except Exception as e:
        manager.disconnect(websocket, user_id)
        raise
