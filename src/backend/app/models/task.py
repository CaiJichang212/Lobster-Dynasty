from typing import Optional

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.dialects.sqlite import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(String(20), nullable=False, default="normal")
    complexity: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    risk_level: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    time_limit: Mapped[str] = mapped_column(String(20), nullable=False, default="normal")
    required_depts: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    gold_reward: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    prestige_reward: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    exp_reward: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    duration: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    phase: Mapped[str] = mapped_column(String(20), nullable=False, default="idle")
    plans: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    review_comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    grade: Mapped[Optional[str]] = mapped_column(String(1), nullable=True)
    score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    time_remaining: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    game_state_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("game_states.id"), nullable=True)
    planning_official_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    review_official_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    execution_official_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    game_state = relationship("GameState", back_populates="tasks")
