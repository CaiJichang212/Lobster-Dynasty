from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi

from app.api import auth, game, officials, task, event, building, websocket

tags_metadata = [
    {
        "name": "认证",
        "description": "用户注册、登录和身份验证相关接口",
    },
    {
        "name": "游戏状态",
        "description": "游戏状态管理，包括创建新游戏、获取状态、推进时间等",
    },
    {
        "name": "官员",
        "description": "官员管理，包括查看官员信息、更新官员属性等",
    },
    {
        "name": "任务",
        "description": "任务流程管理，包括颁布圣旨、提交方案、审议、执行等",
    },
    {
        "name": "事件",
        "description": "游戏事件处理，包括获取事件、处理事件选项等",
    },
    {
        "name": "建筑",
        "description": "建筑升级管理，包括查看建筑、升级建筑等",
    },
    {
        "name": "WebSocket",
        "description": "实时通信接口，用于游戏状态实时更新、任务进度推送等",
    },
]

app = FastAPI(
    title="龙虾王朝 API",
    description="""
## 龙虾王朝后端API服务

龙虾王朝（Lobster Dynasty）是一款基于中国古代朝廷政治的策略游戏。

### 核心玩法
- **三省六部制**: 中书省、门下省、尚书省协同处理政务
- **任务流程**: 颁布圣旨 → 方案规划 → 审议封驳 → 执行反馈
- **官员管理**: 招募、培养、派遣官员处理各类政务
- **资源经营**: 管理金币、政令、威望、粮饷等资源
- **随机事件**: 应对各种突发状况，做出关键决策

### 技术特点
- 基于 FastAPI 构建的高性能 RESTful API
- WebSocket 实时通信支持
- LangChain + LangGraph 驱动的 AI 代理系统
- SQLAlchemy ORM 数据持久化

### 认证方式
使用 JWT Bearer Token 认证，在请求头中添加：
```
Authorization: Bearer <your_access_token>
```
""",
    version="1.0.0",
    openapi_tags=tags_metadata,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    contact={
        "name": "龙虾王朝开发团队",
        "email": "dev@lobster-dynasty.com",
    },
    license_info={
        "name": "MIT License",
    },
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(game.router, prefix="/api")
app.include_router(officials.router, prefix="/api")
app.include_router(task.router)
app.include_router(event.router, prefix="/api")
app.include_router(building.router, prefix="/api")
app.include_router(websocket.router)


@app.get(
    "/health",
    summary="健康检查",
    description="检查服务是否正常运行",
    tags=["游戏状态"],
)
async def health_check():
    return {"status": "healthy", "message": "龙虾王朝后端服务运行正常"}


@app.get(
    "/",
    summary="API根路径",
    description="返回API基本信息",
    tags=["游戏状态"],
)
async def root():
    return {
        "name": "龙虾王朝 API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
