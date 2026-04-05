from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User
from app.models.game_state import GameState
from app.models.official import Official
from app.schemas.game import GameStateResponse, ResourceUpdate

router = APIRouter(prefix="/game", tags=["游戏状态"])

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

    user_id: int = payload.get("user_id")
    if user_id is None:
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception

    return user


DEFAULT_OFFICIALS = [
    {"id": "official_001", "name": "龙虾丞相", "title": "丞相", "role": "zhongshu", "dept": "中书省", "rarity": 5, "planning": 90, "review": 85, "execution": 80, "loyalty": 95},
    {"id": "official_002", "name": "龙虾侍郎", "title": "侍郎", "role": "menxia", "dept": "门下省", "rarity": 4, "review": 88, "execution": 75, "risk_control": 82},
    {"id": "official_003", "name": "龙虾尚书", "title": "尚书", "role": "shangshu", "dept": "尚书省", "rarity": 4, "execution": 90, "efficiency": 85, "discipline": 80},
    {"id": "official_004", "name": "户部龙虾", "title": "户部尚书", "role": "hubu", "dept": "户部", "rarity": 4, "planning": 85, "diplomacy": 70, "efficiency": 88},
    {"id": "official_005", "name": "工部龙虾", "title": "工部尚书", "role": "gongbu", "dept": "工部", "rarity": 4, "engineering": 92, "creativity": 85, "execution": 80},
    {"id": "official_006", "name": "刑部龙虾", "title": "刑部尚书", "role": "xingbu", "dept": "刑部", "rarity": 4, "strictness": 90, "risk_control": 85, "discipline": 88},
    {"id": "official_007", "name": "吏部龙虾", "title": "吏部尚书", "role": "libu", "dept": "吏部", "rarity": 4, "review": 88, "diplomacy": 82, "loyalty": 85},
    {"id": "official_008", "name": "礼部龙虾", "title": "礼部尚书", "role": "rebu", "dept": "礼部", "rarity": 3, "diplomacy": 90, "creativity": 75, "emperor_relation": 80},
    {"id": "official_009", "name": "兵部龙虾", "title": "兵部尚书", "role": "bingbu", "dept": "兵部", "rarity": 4, "execution": 85, "risk": 80, "discipline": 82},
    {"id": "official_010", "name": "司天监龙虾", "title": "司天监", "role": "sitiangjian", "dept": "司天监", "rarity": 3, "planning": 80, "creativity": 88, "risk_control": 75},
    {"id": "official_011", "name": "锦衣卫龙虾", "title": "锦衣卫指挥使", "role": "jinyiwei", "dept": "锦衣卫", "rarity": 4, "strictness": 92, "risk": 85, "loyalty": 90},
    {"id": "official_012", "name": "侍博席龙虾", "title": "侍博席", "role": "shiboxi", "dept": "侍博席", "rarity": 3, "creativity": 85, "efficiency": 78, "emperor_relation": 88},
    {"id": "official_013", "name": "中书舍人", "title": "中书舍人", "role": "zhongshu", "dept": "中书省", "rarity": 3, "planning": 75, "review": 78, "execution": 70},
    {"id": "official_014", "name": "门下给事", "title": "给事中", "role": "menxia", "dept": "门下省", "rarity": 3, "review": 80, "risk_control": 75},
    {"id": "official_015", "name": "户部员外郎", "title": "员外郎", "role": "hubu", "dept": "户部", "rarity": 2, "planning": 70, "efficiency": 72},
    {"id": "official_016", "name": "工部主事", "title": "主事", "role": "gongbu", "dept": "工部", "rarity": 2, "engineering": 75, "execution": 70},
    {"id": "official_017", "name": "刑部主事", "title": "主事", "role": "xingbu", "dept": "刑部", "rarity": 2, "strictness": 78, "discipline": 75},
    {"id": "official_018", "name": "吏部员外郎", "title": "员外郎", "role": "libu", "dept": "吏部", "rarity": 2, "review": 72, "diplomacy": 68},
    {"id": "official_019", "name": "礼部主事", "title": "主事", "role": "rebu", "dept": "礼部", "rarity": 2, "diplomacy": 75, "creativity": 70},
    {"id": "official_020", "name": "兵部员外郎", "title": "员外郎", "role": "bingbu", "dept": "兵部", "rarity": 2, "execution": 72, "risk": 70},
    {"id": "official_021", "name": "锦衣卫千户", "title": "千户", "role": "jinyiwei", "dept": "锦衣卫", "rarity": 3, "strictness": 80, "risk": 78, "loyalty": 82},
]


@router.get("/state", response_model=GameStateResponse)
async def get_game_state(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = db.query(GameState).filter(GameState.user_id == current_user.id).first()
    if not game_state:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="游戏状态不存在，请先创建新游戏"
        )
    
    return game_state


@router.put("/resources", response_model=GameStateResponse)
async def update_resources(
    resource_update: ResourceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = db.query(GameState).filter(GameState.user_id == current_user.id).first()
    if not game_state:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="游戏状态不存在"
        )
    
    update_data = resource_update.model_dump(exclude_unset=True)
    
    for field, value in update_data.items():
        if value is not None:
            current_value = getattr(game_state, field)
            new_value = current_value + value
            if new_value < 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"{field}不能为负数"
                )
            setattr(game_state, field, new_value)
    
    db.commit()
    db.refresh(game_state)
    
    return game_state


@router.post("/new-game", response_model=GameStateResponse)
async def create_new_game(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_game = db.query(GameState).filter(GameState.user_id == current_user.id).first()
    if existing_game:
        db.query(Official).filter(Official.game_state_id == existing_game.id).delete()
        db.delete(existing_game)
        db.commit()
    
    new_game_state = GameState(
        user_id=current_user.id,
        gold=300,
        decree=4,
        max_decree=4,
        prestige=20,
        tech=0,
        supply=40,
        stability=70,
        day=1,
        season="春",
        hour="辰时",
        chapter=1,
        completed_task_count=0,
        game_phase="playing"
    )
    db.add(new_game_state)
    db.commit()
    db.refresh(new_game_state)
    
    for official_data in DEFAULT_OFFICIALS:
        official = Official(
            id=official_data["id"],
            name=official_data["name"],
            title=official_data["title"],
            role=official_data["role"],
            dept=official_data["dept"],
            rarity=official_data["rarity"],
            game_state_id=new_game_state.id
        )
        
        for attr in ["planning", "review", "execution", "risk_control", "engineering", 
                     "diplomacy", "strictness", "risk", "loyalty", "creativity", 
                     "discipline", "efficiency", "emperor_relation"]:
            if attr in official_data:
                setattr(official, attr, official_data[attr])
        
        db.add(official)
    
    db.commit()
    
    return new_game_state


@router.post("/advance-day", response_model=GameStateResponse)
async def advance_day(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = db.query(GameState).filter(GameState.user_id == current_user.id).first()
    if not game_state:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="游戏状态不存在"
        )
    
    game_state.day += 1
    
    if game_state.day > 30:
        game_state.day = 1
        season_map = {"春": "夏", "夏": "秋", "秋": "冬", "冬": "春"}
        game_state.season = season_map.get(game_state.season, "春")
    
    game_state.decree = game_state.max_decree
    
    db.commit()
    db.refresh(game_state)
    
    return game_state


@router.post("/save")
async def save_game(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        save_data = await request.json()
        
        game_state = db.query(GameState).filter(GameState.user_id == current_user.id).first()
        
        if not game_state:
            game_state = GameState(user_id=current_user.id)
            db.add(game_state)
        
        # 更新游戏状态
        for field in ['gold', 'decree', 'max_decree', 'prestige', 'tech', 'supply', 
                      'stability', 'day', 'season', 'hour', 'chapter', 'completed_task_count', 'game_phase']:
            if field in save_data:
                setattr(game_state, field, save_data[field])
        
        db.commit()
        db.refresh(game_state)
        
        # 保存官员数据
        if 'officials' in save_data:
            db.query(Official).filter(Official.game_state_id == game_state.id).delete()
            
            for official_data in save_data['officials']:
                official = Official(
                    id=official_data.get('id', f"official_{official_data.get('name', 'unknown')}"),
                    name=official_data.get('name', '未知'),
                    title=official_data.get('title', ''),
                    role=official_data.get('role', ''),
                    dept=official_data.get('dept', ''),
                    rarity=official_data.get('rarity', 1),
                    game_state_id=game_state.id,
                    busy=official_data.get('busy', False),
                    emperor_relation=official_data.get('emperor_relation', 50)
                )
                
                for attr in ["planning", "review", "execution", "risk_control", "engineering", 
                             "diplomacy", "strictness", "risk", "loyalty", "creativity", 
                             "discipline", "efficiency"]:
                    if attr in official_data:
                        setattr(official, attr, official_data[attr])
                
                db.add(official)
            
            db.commit()
        
        return {"status": "success", "message": "游戏已保存", "timestamp": save_data.get('timestamp', int(__import__('time').time() * 1000))}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"保存失败: {str(e)}"
        )


@router.get("/load")
async def load_game(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    game_state = db.query(GameState).filter(GameState.user_id == current_user.id).first()
    
    if not game_state:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="没有找到游戏存档"
        )
    
    officials = db.query(Official).filter(Official.game_state_id == game_state.id).all()
    
    officials_data = []
    for official in officials:
        official_dict = {
            "id": official.id,
            "name": official.name,
            "title": official.title,
            "role": official.role,
            "dept": official.dept,
            "rarity": official.rarity,
            "busy": official.busy,
            "emperor_relation": official.emperor_relation,
        }
        
        for attr in ["planning", "review", "execution", "risk_control", "engineering", 
                     "diplomacy", "strictness", "risk", "loyalty", "creativity", 
                     "discipline", "efficiency"]:
            value = getattr(official, attr, None)
            if value is not None:
                official_dict[attr] = value
        
        officials_data.append(official_dict)
    
    return {
        "version": "1.0.0",
        "timestamp": int(__import__('time').time() * 1000),
        "resources": {
            "gold": game_state.gold,
            "decree": game_state.decree,
            "maxDecree": game_state.max_decree,
            "prestige": game_state.prestige,
            "tech": game_state.tech,
            "supply": game_state.supply,
            "stability": game_state.stability,
            "day": game_state.day,
            "season": game_state.season,
            "hour": game_state.hour,
        },
        "officials": officials_data,
        "chapter": game_state.chapter,
        "completedTaskCount": game_state.completed_task_count,
        "gamePhase": game_state.game_phase,
    }
