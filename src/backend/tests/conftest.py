import os
import sys
from typing import Generator

import bcrypt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, backend_dir)

from app.core.database import Base
from app.core.security import create_access_token
from main import app
from app.models.game_state import GameState
from app.models.official import Official
from app.models.task import Task
from app.models.user import User


def hash_password_test(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def test_db() -> Generator[Session, None, None]:
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def test_client(test_db: Session) -> TestClient:
    def override_get_db():
        yield test_db

    from app.api.deps import get_db as get_db_deps
    from app.core.database import get_db as get_db_core
    app.dependency_overrides[get_db_deps] = override_get_db
    app.dependency_overrides[get_db_core] = override_get_db

    with TestClient(app) as client:
        yield client

    app.dependency_overrides.clear()


@pytest.fixture(scope="function")
def test_user(test_db: Session) -> User:
    hashed_password = hash_password_test("testpassword123")
    user = User(
        username="testuser",
        email="testuser@lobster.local",
        hashed_password=hashed_password,
        is_active=True,
    )
    test_db.add(user)
    test_db.commit()
    test_db.refresh(user)
    return user


@pytest.fixture(scope="function")
def auth_headers(test_user: User) -> dict[str, str]:
    access_token = create_access_token(
        data={"sub": test_user.username, "user_id": test_user.id}
    )
    return {"Authorization": f"Bearer {access_token}"}


@pytest.fixture(scope="function")
def test_game_state(test_db: Session, test_user: User) -> GameState:
    game_state = GameState(
        user_id=test_user.id,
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
        game_phase="playing",
    )
    test_db.add(game_state)
    test_db.commit()
    test_db.refresh(game_state)
    return game_state


@pytest.fixture(scope="function")
def test_official(test_db: Session, test_game_state: GameState) -> Official:
    official = Official(
        id="official_test_001",
        name="测试龙虾",
        title="测试尚书",
        role="shangshu",
        dept="尚书省",
        rarity=4,
        level=1,
        exp=0,
        max_exp=50,
        stamina=100,
        max_stamina=100,
        planning=80,
        review=75,
        execution=85,
        game_state_id=test_game_state.id,
    )
    test_db.add(official)
    test_db.commit()
    test_db.refresh(official)
    return official


@pytest.fixture(scope="function")
def test_task(test_db: Session, test_game_state: GameState) -> Task:
    task = Task(
        id="task_test_001",
        title="测试任务",
        description="这是一个测试任务",
        priority="normal",
        complexity=2,
        risk_level=1,
        time_limit="normal",
        phase="planning",
        plans=[
            {
                "id": "plan_0",
                "title": "方案一：稳健执行",
                "description": "稳健执行方案",
                "steps": ["步骤1", "步骤2", "步骤3"],
                "gold_cost": 30,
                "supply_cost": 10,
                "risk_note": "低风险",
                "estimated_time": 3,
            }
        ],
        game_state_id=test_game_state.id,
    )
    test_db.add(task)
    test_db.commit()
    test_db.refresh(task)
    return task
