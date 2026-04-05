from sqlalchemy import Boolean, Integer, String, Text, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Official(Base):
    __tablename__ = "officials"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    title: Mapped[str] = mapped_column(String(50), nullable=False)
    role: Mapped[str] = mapped_column(String(30), nullable=False)
    dept: Mapped[str] = mapped_column(String(50), nullable=False)
    rarity: Mapped[int] = mapped_column(Integer, nullable=False)
    level: Mapped[int] = mapped_column(Integer, default=1)
    exp: Mapped[int] = mapped_column(Integer, default=0)
    max_exp: Mapped[int] = mapped_column(Integer, default=50)
    stamina: Mapped[int] = mapped_column(Integer, default=100)
    max_stamina: Mapped[int] = mapped_column(Integer, default=100)
    avatar: Mapped[str] = mapped_column(String(10), default="🦞")
    color: Mapped[str] = mapped_column(String(20), default="#3498db")
    planning: Mapped[int] = mapped_column(Integer, default=50)
    review: Mapped[int] = mapped_column(Integer, default=50)
    execution: Mapped[int] = mapped_column(Integer, default=50)
    risk_control: Mapped[int] = mapped_column(Integer, default=50)
    engineering: Mapped[int] = mapped_column(Integer, default=50)
    diplomacy: Mapped[int] = mapped_column(Integer, default=50)
    strictness: Mapped[int] = mapped_column(Integer, default=50)
    risk: Mapped[int] = mapped_column(Integer, default=50)
    loyalty: Mapped[int] = mapped_column(Integer, default=50)
    creativity: Mapped[int] = mapped_column(Integer, default=50)
    discipline: Mapped[int] = mapped_column(Integer, default=50)
    efficiency: Mapped[int] = mapped_column(Integer, default=50)
    emperor_relation: Mapped[int] = mapped_column(Integer, default=50)
    personality: Mapped[str] = mapped_column(String(100), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    dialogue: Mapped[list] = mapped_column(JSON, default=list)
    faction: Mapped[str] = mapped_column(String(20), default="neutral")
    busy: Mapped[bool] = mapped_column(Boolean, default=False)
    game_state_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("game_states.id"), nullable=True)

    game_state = relationship("GameState", back_populates="officials")
