from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class GameState(Base):
    __tablename__ = "game_states"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    gold = Column(Integer, default=300, nullable=False)
    decree = Column(Integer, default=4, nullable=False)
    max_decree = Column(Integer, default=4, nullable=False)
    prestige = Column(Integer, default=20, nullable=False)
    tech = Column(Integer, default=0, nullable=False)
    supply = Column(Integer, default=40, nullable=False)
    stability = Column(Integer, default=70, nullable=False)
    day = Column(Integer, default=1, nullable=False)
    season = Column(String(10), default="春", nullable=False)
    hour = Column(String(10), default="辰时", nullable=False)
    chapter = Column(Integer, default=1, nullable=False)
    completed_task_count = Column(Integer, default=0, nullable=False)
    game_phase = Column(String(20), default="playing", nullable=False)

    user = relationship("User", back_populates="game_states")
    tasks = relationship("Task", back_populates="game_state", cascade="all, delete-orphan")
    officials = relationship("Official", back_populates="game_state", cascade="all, delete-orphan")
