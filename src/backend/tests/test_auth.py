import pytest
from fastapi import status
from fastapi.testclient import TestClient


def test_register_success(test_client: TestClient) -> None:
    response = test_client.post(
        "/api/auth/register",
        json={"username": "newuser", "password": "newpassword123"}
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["username"] == "newuser"
    assert "id" in data
    assert "created_at" in data


def test_register_duplicate(test_client: TestClient, test_user) -> None:
    response = test_client.post(
        "/api/auth/register",
        json={"username": "testuser", "password": "anotherpassword"}
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "用户名已存在" in response.json()["detail"]


def test_login_success(test_client: TestClient, test_user) -> None:
    response = test_client.post(
        "/api/auth/login",
        data={"username": "testuser", "password": "testpassword123"}
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password(test_client: TestClient, test_user) -> None:
    response = test_client.post(
        "/api/auth/login",
        data={"username": "testuser", "password": "wrongpassword"}
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
    assert "用户名或密码错误" in response.json()["detail"]


def test_login_nonexistent_user(test_client: TestClient) -> None:
    response = test_client.post(
        "/api/auth/login",
        data={"username": "nonexistent", "password": "password123"}
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_get_current_user(test_client: TestClient, auth_headers: dict) -> None:
    response = test_client.get(
        "/api/auth/me",
        headers=auth_headers
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["username"] == "testuser"
    assert data["is_active"] is True


def test_get_current_user_unauthorized(test_client: TestClient) -> None:
    response = test_client.get("/api/auth/me")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
