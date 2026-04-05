from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User
from app.models.game_state import GameState
from app.models.official import Official
from app.schemas.official import OfficialResponse, OfficialUpdate

router = APIRouter(prefix="/officials", tags=["官员"])

security = HTTPBearer()


def get_current_user(
    db: Session = Depends(get_db),
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="无法验证凭据",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(credentials.credentials)
    if payload is None:
        raise credentials_exception
    
    user_id: int = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    
    return user


def get_user_game_state(db: Session, user_id: int) -> GameState:
    game_state = db.query(GameState).filter(GameState.user_id == user_id).first()
    if not game_state:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="游戏状态不存在，请先创建新游戏"
        )
    return game_state


@router.get("", response_model=List[OfficialResponse])
async def get_all_officials(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = get_user_game_state(db, current_user.id)
    
    officials = db.query(Official).filter(
        Official.game_state_id == game_state.id
    ).all()
    
    return officials


@router.get("/{official_id}", response_model=OfficialResponse)
async def get_official(
    official_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = get_user_game_state(db, current_user.id)
    
    official = db.query(Official).filter(
        Official.id == official_id,
        Official.game_state_id == game_state.id
    ).first()
    
    if not official:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"官员 {official_id} 不存在"
        )
    
    return official


@router.put("/{official_id}", response_model=OfficialResponse)
async def update_official(
    official_id: str,
    official_update: OfficialUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = get_user_game_state(db, current_user.id)
    
    official = db.query(Official).filter(
        Official.id == official_id,
        Official.game_state_id == game_state.id
    ).first()
    
    if not official:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"官员 {official_id} 不存在"
        )
    
    update_data = official_update.model_dump(exclude_unset=True)
    
    for field, value in update_data.items():
        if value is not None:
            setattr(official, field, value)
    
    db.commit()
    db.refresh(official)
    
    return official
