import pytest
from fastapi import status
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session


def test_issue_edict(test_client: TestClient, test_game_state, test_db: Session) -> None:
    response = test_client.post(
        "/api/task/issue-edict",
        json={
            "edict_text": "修建水利工程，灌溉农田",
            "game_state_id": test_game_state.id
        }
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "圣旨" in data["title"]
    assert data["phase"] == "planning"
    assert data["plans"] is not None
    assert len(data["plans"]) > 0


def test_issue_edict_no_decree(test_client: TestClient, test_game_state, test_db: Session) -> None:
    test_game_state.decree = 0
    test_db.commit()

    response = test_client.post(
        "/api/task/issue-edict",
        json={
            "edict_text": "修建水利工程",
            "game_state_id": test_game_state.id
        }
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "政令值不足" in response.json()["detail"]


def test_submit_plan(test_client: TestClient, test_task, test_official, test_game_state, test_db: Session) -> None:
    response = test_client.post(
        "/api/task/submit-plan",
        json={
            "task_id": test_task.id,
            "plan_index": 0,
            "official_id": test_official.id
        }
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["phase"] == "review"
    assert data["planning_official_id"] == test_official.id


def test_submit_plan_wrong_phase(test_client: TestClient, test_task, test_official, test_db: Session) -> None:
    test_task.phase = "executing"
    test_db.commit()

    response = test_client.post(
        "/api/task/submit-plan",
        json={
            "task_id": test_task.id,
            "plan_index": 0,
            "official_id": test_official.id
        }
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "不在规划阶段" in response.json()["detail"]


def test_approve_review(test_client: TestClient, test_task, test_official, test_db: Session) -> None:
    test_task.phase = "review"
    test_db.commit()

    response = test_client.post(
        "/api/task/approve-review",
        json={
            "task_id": test_task.id,
            "official_id": test_official.id
        }
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["phase"] == "executing"
    assert data["review_official_id"] == test_official.id


def test_approve_review_wrong_phase(test_client: TestClient, test_task, test_official, test_db: Session) -> None:
    response = test_client.post(
        "/api/task/approve-review",
        json={
            "task_id": test_task.id,
            "official_id": test_official.id
        }
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "不在审议阶段" in response.json()["detail"]


def test_complete_task(test_client: TestClient, test_task, test_official, test_game_state, test_db: Session) -> None:
    test_task.phase = "executing"
    test_task.execution_official_id = test_official.id
    test_db.commit()

    response = test_client.post(
        "/api/task/complete",
        json={"task_id": test_task.id}
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["phase"] == "completed"
    assert data["score"] is not None
    assert data["grade"] is not None


def test_complete_task_wrong_phase(test_client: TestClient, test_task, test_db: Session) -> None:
    response = test_client.post(
        "/api/task/complete",
        json={"task_id": test_task.id}
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "不在执行阶段" in response.json()["detail"]


def test_task_not_found(test_client: TestClient) -> None:
    response = test_client.post(
        "/api/task/submit-plan",
        json={
            "task_id": "nonexistent_task",
            "plan_index": 0,
            "official_id": "official_test_001"
        }
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND
