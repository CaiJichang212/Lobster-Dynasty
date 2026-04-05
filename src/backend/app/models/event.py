from datetime import datetime
from typing import Optional

from sqlalchemy import Boolean, DateTime, Integer, String, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.sqlite import JSON

from app.core.database import Base


class GameEvent(Base):
    __tablename__ = "game_events"

    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    event_type: Mapped[str] = mapped_column(String(20), nullable=False)
    options: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    game_state_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("game_states.id"), nullable=True)


class Building(Base):
    __tablename__ = "buildings"

    id: Mapped[str] = mapped_column(String(30), primary_key=True)
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    effect: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    unlock_cond: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    level: Mapped[int] = mapped_column(Integer, default=1)
    max_level: Mapped[int] = mapped_column(Integer, default=5)
    base_cost: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    unlocked: Mapped[bool] = mapped_column(Boolean, default=False)
    game_state_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("game_states.id"), nullable=True)


class MemorialRecord(Base):
    __tablename__ = "memorial_records"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    task_title: Mapped[str] = mapped_column(String(100), nullable=False)
    grade: Mapped[str] = mapped_column(String(1), nullable=False)
    score: Mapped[int] = mapped_column(Integer, default=0)
    gold_change: Mapped[int] = mapped_column(Integer, default=0)
    prestige_change: Mapped[int] = mapped_column(Integer, default=0)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    phase: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    game_state_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("game_states.id"), nullable=True)
