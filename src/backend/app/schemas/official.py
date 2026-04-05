from typing import Literal
from pydantic import BaseModel, Field


OfficialRole = Literal[
    "zhongshu", "menxia", "shangshu", "hubu", "gongbu", "xingbu",
    "libu", "rebu", "bingbu", "sitiangjian", "jinyiwei", "shiboxi"
]

FactionType = Literal["conservative", "reform", "neutral"]


class OfficialBase(BaseModel):
    id: str = Field(..., max_length=50, description="官员唯一标识")
    name: str = Field(..., max_length=50, description="官员姓名")
    title: str = Field(..., max_length=50, description="官职")
    role: OfficialRole = Field(..., description="官员角色类型")
    dept: str = Field(..., max_length=50, description="所属部门")
    rarity: int = Field(..., ge=1, le=5, description="稀有度 1-5")
    level: int = Field(default=1, ge=1, description="等级")
    exp: int = Field(default=0, ge=0, description="当前经验值")
    max_exp: int = Field(default=50, ge=1, description="升级所需经验")
    stamina: int = Field(default=100, ge=0, description="当前体力")
    max_stamina: int = Field(default=100, ge=1, description="最大体力")
    avatar: str = Field(default="🦞", max_length=10, description="头像表情")
    color: str = Field(default="#3498db", max_length=20, description="主题颜色")
    planning: int = Field(default=50, ge=0, le=100, description="规划能力")
    review: int = Field(default=50, ge=0, le=100, description="审核能力")
    execution: int = Field(default=50, ge=0, le=100, description="执行能力")
    risk_control: int = Field(default=50, ge=0, le=100, description="风控能力")
    engineering: int = Field(default=50, ge=0, le=100, description="工程能力")
    diplomacy: int = Field(default=50, ge=0, le=100, description="外交能力")
    strictness: int = Field(default=50, ge=0, le=100, description="严苛度")
    risk: int = Field(default=50, ge=0, le=100, description="冒险倾向")
    loyalty: int = Field(default=50, ge=0, le=100, description="忠诚度")
    creativity: int = Field(default=50, ge=0, le=100, description="创造力")
    discipline: int = Field(default=50, ge=0, le=100, description="纪律性")
    efficiency: int = Field(default=50, ge=0, le=100, description="效率")
    emperor_relation: int = Field(default=50, ge=0, le=100, description="与皇帝关系")
    personality: str = Field(default="", max_length=100, description="性格描述")
    description: str = Field(default="", description="详细描述")
    dialogue: list[str] = Field(default_factory=list, description="台词列表")
    faction: FactionType = Field(default="neutral", description="派系")
    busy: bool = Field(default=False, description="是否忙碌")


class OfficialCreate(OfficialBase):
    game_state_id: int | None = Field(default=None, description="关联的游戏状态ID")


class OfficialUpdate(BaseModel):
    name: str | None = Field(default=None, max_length=50)
    title: str | None = Field(default=None, max_length=50)
    role: OfficialRole | None = Field(default=None)
    dept: str | None = Field(default=None, max_length=50)
    rarity: int | None = Field(default=None, ge=1, le=5)
    level: int | None = Field(default=None, ge=1)
    exp: int | None = Field(default=None, ge=0)
    max_exp: int | None = Field(default=None, ge=1)
    stamina: int | None = Field(default=None, ge=0)
    max_stamina: int | None = Field(default=None, ge=1)
    avatar: str | None = Field(default=None, max_length=10)
    color: str | None = Field(default=None, max_length=20)
    planning: int | None = Field(default=None, ge=0, le=100)
    review: int | None = Field(default=None, ge=0, le=100)
    execution: int | None = Field(default=None, ge=0, le=100)
    risk_control: int | None = Field(default=None, ge=0, le=100)
    engineering: int | None = Field(default=None, ge=0, le=100)
    diplomacy: int | None = Field(default=None, ge=0, le=100)
    strictness: int | None = Field(default=None, ge=0, le=100)
    risk: int | None = Field(default=None, ge=0, le=100)
    loyalty: int | None = Field(default=None, ge=0, le=100)
    creativity: int | None = Field(default=None, ge=0, le=100)
    discipline: int | None = Field(default=None, ge=0, le=100)
    efficiency: int | None = Field(default=None, ge=0, le=100)
    emperor_relation: int | None = Field(default=None, ge=0, le=100)
    personality: str | None = Field(default=None, max_length=100)
    description: str | None = Field(default=None)
    dialogue: list[str] | None = Field(default=None)
    faction: FactionType | None = Field(default=None)
    busy: bool | None = Field(default=None)
    game_state_id: int | None = Field(default=None)


class OfficialResponse(OfficialBase):
    game_state_id: int | None = Field(default=None, description="关联的游戏状态ID")

    class Config:
        from_attributes = True
