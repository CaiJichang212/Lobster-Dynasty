# 龙虾王朝后端服务

基于 FastAPI + LangChain + LangGraph 的中国古代朝廷模拟游戏后端。

## 技术栈

| 组件 | 技术 | 版本 |
|------|------|------|
| Web框架 | FastAPI | >=0.104.0 |
| Agent Runtime | LangChain + LangGraph | >=0.1.0 |
| LLM | 千问3.5-122B (ModelScope) / OpenAI | - |
| 数据库 | SQLAlchemy + SQLite | >=2.0.0 |
| 认证 | JWT + OAuth2 | python-jose |
| 包管理 | UV | - |
| 异步服务器 | Uvicorn | >=0.24.0 |

## 快速开始

### 1. 安装UV

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### 2. 安装依赖

```bash
cd src/backend
uv sync
```

### 3. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入 MODELSCOPE_API_KEY 或 OPENAI_API_KEY
```

### 4. 运行服务

```bash
uv run python main.py
```

服务启动后访问：
- API文档：http://localhost:8000/docs
- ReDoc：http://localhost:8000/redoc
- 健康检查：http://localhost:8000/health

## 大模型配置

项目支持两种LLM后端：

### 千问3.5 (ModelScope)

```python
MODELSCOPE_API_KEY: str          # ModelScope API密钥
MODELSCOPE_API_BASE: str = "https://api-inference.modelscope.cn/v1"
QWEN_MODEL_NAME: str = "Qwen/Qwen3.5-122B-A10B"
QWEN_MAX_TOKENS: int = 65536
QWEN_TEMPERATURE: float = 1.0
QWEN_TOP_P: float = 0.95
QWEN_PRESENCE_PENALTY: float = 1.5
```

### OpenAI

```python
OPENAI_API_KEY: str              # OpenAI API密钥
# 默认使用 gpt-4 模型
```

## 项目结构

```
src/backend/
├── app/
│   ├── api/                    # API路由层
│   │   ├── auth.py            # 用户认证（注册/登录）
│   │   ├── game.py            # 游戏状态管理
│   │   ├── officials.py       # 官员管理
│   │   ├── task.py            # 任务流程
│   │   ├── event.py           # 随机事件
│   │   ├── building.py        # 建筑升级
│   │   ├── websocket.py       # WebSocket实时通信
│   │   └── deps.py            # 依赖注入
│   │
│   ├── core/                   # 核心配置
│   │   ├── config.py          # 配置管理（环境变量）
│   │   ├── database.py        # 数据库连接
│   │   ├── llm.py             # LLM管理器（单例模式）
│   │   └── security.py        # 安全模块（JWT/密码哈希）
│   │
│   ├── models/                 # SQLAlchemy数据模型
│   │   ├── user.py            # 用户模型
│   │   ├── game_state.py      # 游戏状态模型
│   │   ├── official.py        # 官员模型
│   │   ├── task.py            # 任务模型
│   │   └── event.py           # 事件/建筑模型
│   │
│   ├── schemas/                # Pydantic数据模式
│   │   ├── user.py            # 用户请求/响应模式
│   │   ├── game.py            # 游戏状态模式
│   │   ├── official.py        # 官员模式
│   │   ├── task.py            # 任务模式
│   │   ├── event.py           # 事件模式
│   │   ├── agent.py           # Agent交互模式
│   │   └── websocket.py       # WebSocket消息模式
│   │
│   ├── services/               # 业务逻辑层
│   │   ├── game_service.py    # 游戏状态服务
│   │   ├── task_service.py    # 任务处理服务
│   │   └── event_service.py   # 事件处理服务
│   │
│   ├── agents/                 # LangChain Agent系统
│   │   ├── base.py            # 基础Agent抽象类
│   │   ├── zhongshu.py        # 中书省Agent（方案规划）
│   │   ├── menxia.py          # 门下省Agent（审议封驳）
│   │   ├── shangshu.py        # 尚书省Agent（执行调度）
│   │   ├── tools.py           # Agent工具函数
│   │   └── prompts.py         # 提示词模板
│   │
│   └── graph/                  # LangGraph工作流
│       ├── state.py           # 任务状态定义
│       ├── nodes.py           # 工作流节点
│       └── task_flow.py       # 任务流程图
│
├── tests/                      # 测试
│   ├── conftest.py            # 测试配置
│   ├── test_auth.py           # 认证测试
│   ├── test_game.py           # 游戏状态测试
│   └── test_task.py           # 任务测试
│
├── pyproject.toml             # UV项目配置
├── main.py                    # 应用入口
├── Dockerfile                 # Docker构建文件
└── docker-compose.yml         # Docker编排配置
```

## 核心系统架构

### 三省六部制

游戏模拟中国古代三省六部制，通过AI Agent实现政务处理：

```
┌─────────────────────────────────────────────────────────────┐
│                        皇帝（玩家）                           │
│                     颁布圣旨 / 做出决策                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      中书省 (Zhongshu)                       │
│  ┌─────────────┐  ┌─────────────┐                           │
│  │   宣麻       │  │   墨诏       │                           │
│  │ (起草诏令)    │  │ (拟定方案)   │                           │
│  └─────────────┘  └─────────────┘                           │
│  职责：方案规划、政策制定、诏令起草                               │
│  能力：谋略、创造力                                            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      门下省 (Menxia)                         │
│  ┌─────────────┐  ┌─────────────┐                           │
│  │   给事中     │  │   谏议大夫    │                          │
│  │ (审核方案)   │  │ (提出建议)    │                           │
│  └─────────────┘  └─────────────┘                           │
│  职责：审议封驳、风险评估、逻辑审查                               │
│  能力：审核、风险控制、严谨                                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      尚书省 (Shangshu)                       │
│  ┌─────────────┐  ┌─────────────┐                           │
│  │   尚书令     │  │   左右仆射    │                           │
│  │ (统筹执行)    │  │ (协调六部)   │                           │
│  └─────────────┘  └─────────────┘                           │
│  职责：执行调度、资源分配、进度管理                               │
│  能力：执行力、效率、纪律                                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        六部执行                              │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐      │
│  │ 户部  │ │ 工部 │ │ 刑部  │ │ 吏部  │ │ 兵部 │ │ 礼部  │      │
│  │财政   │ │建设  │ │司法   │ │人事   │ │军事  │ │外交   │      │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘      │
└─────────────────────────────────────────────────────────────┘
```

### LangGraph 任务流程

```python
# 任务状态流转
TaskState:
  - task_id: str           # 任务ID
  - task_title: str        # 任务标题
  - task_description: str  # 任务描述
  - phase: str             # 当前阶段
  - plans: List[dict]      # 生成的方案列表
  - selected_plan: int     # 选中的方案索引
  - review_result: dict    # 审议结果
  - execution_result: dict # 执行结果
  - officials: dict        # 参与官员
  - messages: List[str]    # 流程消息

# 工作流图
planning → review → execution → memorial → END
    ↑         │
    └─────────┘ (打回重拟)
```

### Agent 能力系统

| 能力属性 | 说明 | 影响范围 |
|---------|------|---------|
| planning | 谋略 | 方案质量、资源消耗 |
| review | 审核 | 审议准确度 |
| execution | 执行力 | 执行成功率 |
| risk_control | 风险控制 | 风险识别能力 |
| engineering | 工程 | 工部任务效率 |
| diplomacy | 外交 | 礼部/吏部任务 |
| strictness | 严谨 | 刑部任务、审议严格度 |
| creativity | 创造力 | 方案多样性 |
| efficiency | 效率 | 执行速度 |
| loyalty | 忠诚度 | 特殊事件响应 |

## API端点

### 认证模块 `/api/auth`

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | /register | 用户注册 |
| POST | /login | 用户登录，返回JWT Token |

### 游戏状态模块 `/api/game`

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | /state | 获取当前游戏状态 |
| POST | /new-game | 创建新游戏 |
| PUT | /resources | 更新资源（金币、粮饷等） |
| POST | /advance-day | 推进一天 |
| POST | /save | 保存游戏 |
| GET | /load | 加载游戏 |

### 官员模块 `/api/officials`

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | / | 获取所有官员列表 |
| GET | /{official_id} | 获取指定官员详情 |
| PUT | /{official_id} | 更新官员属性 |

### 任务模块 `/api/task`

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | /issue-edict | 颁布圣旨，创建新任务 |
| POST | /submit-plan | 提交选中的方案 |
| POST | /approve-review | 批准审议通过 |
| POST | /reject-review | 驳回方案，打回重拟 |
| POST | /start-execution | 开始执行任务 |
| POST | /complete | 完成任务，结算奖励 |

### 事件模块 `/api/events`

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | / | 获取事件列表 |
| GET | /active | 获取当前激活的事件 |
| POST | /handle | 处理事件选项 |

### 建筑模块 `/api/buildings`

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | / | 获取建筑列表 |
| POST | /{building_id}/upgrade | 升级建筑 |

### WebSocket `/ws/game/{user_id}`

实时通信接口，用于：
- 游戏状态实时更新
- 任务进度推送
- 事件通知

## 数据模型

### 游戏资源

| 资源 | 说明 | 初始值 |
|------|------|--------|
| gold | 金币 | 300 |
| decree | 政令 | 4 |
| prestige | 威望 | 20 |
| tech | 科技 | 0 |
| supply | 粮饷 | 40 |
| stability | 稳定度 | 70 |

### 官员属性

```python
class Official:
    id: str              # 唯一标识
    name: str            # 姓名
    title: str           # 职位
    role: str            # 角色
    dept: str            # 部门
    rarity: int          # 稀有度 (1-5)
    level: int           # 等级
    exp: int             # 经验值
    stamina: int         # 体力
    
    # 能力属性 (0-100)
    planning: int        # 谋略
    review: int          # 审核
    execution: int       # 执行力
    risk_control: int    # 风险控制
    engineering: int     # 工程
    diplomacy: int       # 外交
    strictness: int      # 严谨
    creativity: int      # 创造力
    efficiency: int      # 效率
    loyalty: int         # 忠诚度
```

### 任务流程

```python
class Task:
    id: str                    # 任务ID
    title: str                 # 标题
    description: str           # 描述
    priority: str              # 优先级
    complexity: int            # 复杂度 (1-5)
    risk_level: int            # 风险等级 (1-5)
    phase: str                 # 阶段: idle/planning/review/executing/completed
    plans: List[dict]          # 生成的方案
    grade: str                 # 评级: S/A/B/C/D/F
    score: int                 # 得分
    
    # 关联官员
    planning_official_id: str  # 规划官员
    review_official_id: str    # 审议官员
    execution_official_id: str # 执行官员
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| SECRET_KEY | JWT密钥 | 随机生成 |
| DATABASE_URL | 数据库连接 | sqlite:///./lobster_dynasty.db |
| MODELSCOPE_API_KEY | ModelScope API密钥 | - |
| OPENAI_API_KEY | OpenAI API密钥 | - |
| QWEN_MODEL_NAME | 千问模型名称 | Qwen/Qwen3.5-122B-A10B |
| QWEN_MAX_TOKENS | 最大Token数 | 65536 |
| QWEN_TEMPERATURE | 温度参数 | 1.0 |

## Docker部署

### 构建镜像

```bash
docker build -t lobster-dynasty-backend .
```

### 使用Docker Compose

```bash
docker-compose up -d --build
```

### 环境配置

在 `docker-compose.yml` 中配置环境变量：

```yaml
environment:
  - MODELSCOPE_API_KEY=your_api_key
  - DATABASE_URL=sqlite:///./data/lobster_dynasty.db
```

## 开发指南

### 运行测试

```bash
uv run pytest
```

### 代码格式化

```bash
uv run ruff format .
```

### 添加新Agent

1. 继承 `BaseAgent` 类
2. 实现 `get_dialogue()` 方法
3. 添加特定业务方法
4. 在 `app/agents/__init__.py` 中注册

```python
from app.agents.base import BaseAgent

class NewAgent(BaseAgent):
    dept_name: str = "新部门"
    
    def get_dialogue(self, context: str) -> str:
        return "对话内容"
```

### 扩展工作流节点

在 `app/graph/nodes.py` 中添加新节点：

```python
def new_node(state: TaskState) -> TaskState:
    # 处理逻辑
    return {
        **state,
        "phase": "new_phase",
        "messages": state["messages"] + ["新消息"]
    }
```

## 许可证

本项目采用 **CC BY-NC 4.0** (Creative Commons Attribution-NonCommercial 4.0 International) 许可证。

### 许可证说明

- ✅ **允许**: 个人学习、研究、非商业用途
- ✅ **允许**: 分享和改编(需注明出处)
- ❌ **禁止**: 商业用途
- ❌ **禁止**: 未经许可的商业化使用

详细条款请查看 [LICENSE](LICENSE) 文件或访问 [Creative Commons BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

### 商业授权

如需商业使用本项目,请联系项目维护者获取商业授权。
