import pytest
from fastapi import status
from fastapi.testclient import TestClient


def test_create_new_game(test_client: TestClient, auth_headers: dict) -> None:
    response = test_client.post(
        "/api/game/new-game",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["gold"] == 300
    assert data["decree"] == 4
    assert data["prestige"] == 20
    assert data["day"] == 1
    assert data["season"] == "春"
    assert data["game_phase"] == "playing"


def test_get_game_state(test_client: TestClient, auth_headers: dict, test_game_state) -> None:
    response = test_client.get(
        "/api/game/state",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["gold"] == 300
    assert data["decree"] == 4
    assert data["prestige"] == 20
    assert data["day"] == 1


def test_get_game_state_not_found(test_client: TestClient, auth_headers: dict) -> None:
    response = test_client.get(
        "/api/game/state",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_resources(test_client: TestClient, auth_headers: dict, test_game_state) -> None:
    response = test_client.put(
        "/api/game/resources",
        headers=auth_headers,
        json={"gold": 100, "prestige": 10}
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["gold"] == 400
    assert data["prestige"] == 30


def test_update_resources_negative(test_client: TestClient, auth_headers: dict, test_game_state) -> None:
    response = test_client.put(
        "/api/game/resources",
        headers=auth_headers,
        json={"gold": -500}
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_advance_day(test_client: TestClient, auth_headers: dict, test_game_state) -> None:
    response = test_client.post(
        "/api/game/advance-day",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["day"] == 2
    assert data["decree"] == data["max_decree"]


def test_advance_day_season_change(test_client: TestClient, auth_headers: dict, test_game_state) -> None:
    test_game_state.day = 30
    from app.api.deps import get_db
    from sqlalchemy.orm import Session

    db = next(test_client.app.dependency_overrides[get_db]())
    db.commit()

    response = test_client.post(
        "/api/game/advance-day",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["day"] == 1
    assert data["season"] == "夏"


def test_create_new_game_overwrites_existing(test_client: TestClient, auth_headers: dict, test_game_state) -> None:
    response = test_client.post(
        "/api/game/new-game",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["gold"] == 300
    assert data["day"] == 1
