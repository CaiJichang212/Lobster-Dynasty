# 🦞 龙虾王朝 (Lobster Dynasty)

> **朝廷经营 + AI任务编排 + 轻度策略模拟 + 角色养成** 的单人主导、异步协作型管理游戏

[![License](https://img.shields.io/badge/license-CC%20BY--NC%204.0-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![LangChain](https://img.shields.io/badge/LangChain-0.1+-1C3C3C?logo=langchain)](https://www.langchain.com/)

---

## 📖 目录

- [项目简介](#项目简介)
- [游戏截图](#游戏截图)
- [核心玩法](#核心玩法)
- [技术架构](#技术架构)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [功能特性](#功能特性)
- [开发指南](#开发指南)
- [相关链接](#相关链接)

---

## 项目简介

龙虾王朝是一款将 **AI多智能体任务编排系统游戏化、朝廷化、角色化** 的策略模拟产品。玩家扮演"龙虾皇帝",通过三省六部龙虾官员完成政务、工程、情报、危机与现实任务,在经营王朝过程中获得成长、资源、剧情推进与组织升级。

### 核心卖点

- 🏛️ **朝廷隐喻天然对应多Agent组织结构** - 三省六部各司其职
- 🎭 **Agent人格不是装饰,而是进入数值系统与事件系统** - 21位官员各具特色
- 📋 **现实任务可接入,虚拟事件可包装** - 两条内容线共存
- ⚖️ **任务不是点击完成,而是可被审议、打回、重试、追责** - 真实的政务流程

### 一句话卖点

> 你不是在"使用AI工具",而是在"经营一个会替你办事的龙虾朝廷"。

---

## 游戏截图

### 主界面
![主界面](asset/主界面.png)

### 任务系统
![任务界面1](asset/任务界面1.png)
![任务界面2](asset/任务界面2.png)
![任务界面3](asset/任务界面3.png)

### 官员系统
![官员1](asset/官员1.png)
![官员2](asset/官员2.png)
![官员3](asset/官员3.png)

### 其他界面
![启动页面](asset/启动页面.png)
![其他1](asset/其他1.png)
![其他2](asset/其他2.png)
![其他3](asset/其他3.png)

---

## 核心玩法

### 核心循环

```mermaid
flowchart LR
    A[皇帝下旨] --> B[中书省拆解任务]
    B --> C[门下省审议与挑刺]
    C --> D[尚书省派工执行]
    D --> E[六部协作与工具调用]
    E --> F[奏折回报]
    F --> G[奖励/惩罚/剧情推进]
    G --> H[官员成长/国库变化/新事件]
    H --> A
```

### 三省六部系统

#### 三省 (主流程)

| 部门 | 职责 | 主官 | 核心能力 |
|------|------|------|----------|
| **中书省** | 接受命令,做任务规划 | 玄墨 (中书令) | 谋略95,大局观最强 |
| **门下省** | 审核规划,提出异议 | 霜钳 (侍中) | 严苛96,宁慢勿错 |
| **尚书省** | 批准后执行,调度六部 | 赤潮 (尚书左仆射) | 执行96,推进中枢 |

#### 六部 (专业模块)

| 部门 | 职责 | 尚书 | 侍郎 |
|------|------|------|------|
| **吏部** | 人事与编制 | 衡章 | 识潮 |
| **户部** | 财政、资源、数据 | 金算盘 | 银筹 |
| **礼部** | 对外表达、奏折包装 | 丹诏 | 玉简 |
| **兵部** | 行动、探索、对抗事件 | 裂甲 | 震壳 |
| **刑部** | 纪律、安全、惩治 | 冷刃 | 铁律 |
| **工部** | 建设、科技、自动化工具 | 青机 | 巧榫 |

#### 暗线机构

| 机构 | 职责 | 负责人 |
|------|------|--------|
| **司天监** | 预判趋势、预警事件 | 星衡 (监正) |
| **锦衣卫** | 隐秘调查、情报收集 | 夜潮 (指挥使) |
| **市舶司** | 对外贸易、外部资源 | 海镜 (提举) |

### 官员人格系统

每位官员拥有6维核心参数:

| 参数 | 范围 | 含义 |
|------|------|------|
| 谋略 | 0-100 | 规划判断与大局观 |
| 严苛 | 0-100 | 规则与挑错倾向 |
| 执行 | 0-100 | 推进与落地能力 |
| 忠诚 | 0-100 | 稳定与服从度 |
| 创造 | 0-100 | 变通与发明能力 |
| 外交 | 0-100 | 表达、协调、对外能力 |

### 派系系统

游戏包含5个职能派系:

| 派系 | 成员 | 特点 | 协作加成 |
|------|------|------|----------|
| 中书策划派 | 玄墨、墨诏 | 重全局设计、制度铺排 | 规划质量 +6% |
| 门下审议派 | 霜钳、玄鉴 | 重审核、纠偏、风控 | 风险事故率 -10% |
| 尚书执行派 | 赤潮、持纲、裂甲、震壳 | 重推进、效率、压进度 | 任务耗时 -8% |
| 六部治理派 | 金算盘、裂甲、青机等 | 重专业职能 | 专业任务成功率 +5% |
| 暗线机构派 | 星衡、夜潮、海镜 | 预判未来、获取隐情 | 特殊事件触发率 +10% |

---

## 技术架构

### 技术栈

#### 前端

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.3.1 | 前端框架 |
| TypeScript | 6.0.2 | 类型安全 |
| Vite | 6.3.5 | 构建工具 |
| Tailwind CSS | 4.1.12 | 样式框架 |
| Motion | 12.23.24 | 动画库 (原 Framer Motion) |
| Radix UI | - | 无障碍组件库 |
| Lucide React | 0.487.0 | 图标库 |
| Recharts | 2.15.2 | 图表库 |

#### 后端

| 技术 | 版本 | 说明 |
|------|------|------|
| FastAPI | 0.104+ | Web框架 |
| LangChain | 0.1+ | Agent Runtime |
| LangGraph | 0.0.20+ | 工作流编排 |
| SQLAlchemy | 2.0+ | ORM |
| SQLite | - | 数据库 |
| JWT + OAuth2 | - | 认证 |
| WebSocket | - | 实时通信 |

#### AI模型

| 模型 | 平台 | 说明 |
|------|------|------|
| 千问3.5-122B-A10B | ModelScope | 主力LLM模型 |

### 系统架构图

```mermaid
flowchart TD
    A[React UI] --> B[Game State Store]
    B --> C[Task Orchestrator]
    C --> D[LangChain Agents]
    D --> E[三省六部Agent]
    E --> F[LLM Model]
    C --> G[Event Engine]
    C --> H[Narrative Engine]
    B --> I[(SQLite)]
    A --> J[WebSocket]
    J --> K[Real-time Updates]
```

---

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- Python >= 3.10
- UV (Python包管理器)

### 后端启动

#### 1. 安装UV

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

#### 2. 安装依赖

```bash
cd src/backend
uv sync
```

#### 3. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件,填入 MODELSCOPE_API_KEY
```

#### 4. 运行服务

```bash
uv run python main.py
```

服务启动后访问:
- API文档: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 前端启动

#### 1. 安装依赖

```bash
cd src/frontend/Lobster-Dynasty-v3
npm install
```

#### 2. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 查看应用。

### Docker部署

```bash
docker-compose up -d --build
```

---

## 项目结构

```
Lobster-Dynasty/
├── src/
│   ├── backend/                 # 后端服务
│   │   ├── app/
│   │   │   ├── api/            # API路由
│   │   │   │   ├── auth.py     # 认证接口
│   │   │   │   ├── game.py     # 游戏接口
│   │   │   │   ├── task.py     # 任务接口
│   │   │   │   └── websocket.py # WebSocket
│   │   │   ├── core/           # 核心配置
│   │   │   │   ├── config.py   # 配置管理
│   │   │   │   ├── database.py # 数据库连接
│   │   │   │   ├── llm.py      # LLM管理器
│   │   │   │   └── security.py # 安全模块
│   │   │   ├── models/         # 数据库模型
│   │   │   ├── schemas/        # Pydantic模式
│   │   │   ├── services/       # 业务逻辑
│   │   │   ├── agents/         # LangChain Agent
│   │   │   │   ├── base.py     # 基础Agent
│   │   │   │   ├── zhongshu.py # 中书省Agent
│   │   │   │   ├── menxia.py   # 门下省Agent
│   │   │   │   └── shangshu.py # 尚书省Agent
│   │   │   └── graph/          # LangGraph工作流
│   │   ├── tests/              # 测试
│   │   ├── main.py             # 应用入口
│   │   ├── requirements.txt    # 依赖列表
│   │   └── pyproject.toml      # UV项目配置
│   │
│   └── frontend/
│       └── Lobster-Dynasty-v3/  # 前端应用
│           ├── src/
│           │   ├── app/
│           │   │   ├── api/            # API调用层
│           │   │   ├── components/     # UI组件
│           │   │   │   ├── ui/         # 基础UI组件
│           │   │   │   ├── ResourceBar.tsx
│           │   │   │   ├── OfficerPanel.tsx
│           │   │   │   ├── TaskPanel.tsx
│           │   │   │   ├── EdictInput.tsx
│           │   │   │   └── ...
│           │   │   ├── context/        # React Context
│           │   │   ├── data/           # 静态数据
│           │   │   ├── pages/          # 页面组件
│           │   │   └── App.tsx
│           │   └── main.tsx
│           ├── package.json
│           └── vite.config.ts
│
├── docs/                        # 文档
│   └── 《龙虾王朝》-PRD-GDD-v3.5版-精简版.md
│
├── asset/                       # 资源文件
│   ├── 主界面.png
│   ├── 任务界面1.png
│   └── ...
│
└── README.md                    # 本文档
```

---

## 功能特性

### 核心系统

#### 1. 资源系统

| 资源 | 说明 | 初始值 |
|------|------|--------|
| 💰 国库金 | 用于支付政务开支 | 300 |
| 📜 政令值 | 每日可颁布的圣旨数量 | 4 |
| ⭐ 威望 | 朝廷声望,影响官员忠诚 | 20 |
| ⚗️ 科技点 | 用于解锁自动化规则 | 0 |
| 🌾 军粮 | 军队供给 | 40 |
| 🏛️ 稳定度 | 朝廷稳定程度 | 70 |

#### 2. 任务系统

任务分类:
- **政务类**: 朝廷内部治理
- **工程类**: 修建、研发、自动化
- **情报类**: 获取信息、调查、分析
- **外交类**: 谈判、接待、联盟
- **危机类**: 火灾、漏洞、官员纠纷、外敌
- **现实映射类**: 接用户真实任务

任务属性:
- 任务等级: 普通 / 重要 / 紧急 / 国运级
- 复杂度: 1-5
- 风险度: 1-5
- 时限: 宽松 / 正常 / 紧迫
- 所需部门: 单部 / 多部

#### 3. 事件系统

事件类型:
- **随机事件**: 官员请假、税银丢失、使团来访
- **连锁事件**: 一个失败引发下一轮危机
- **派系事件**: 官员争论、改革请愿
- **主线事件**: 剧情章节推进
- **黑天鹅事件**: 高收益高风险奇遇

#### 4. 建筑系统

| 建筑 | 效果 |
|------|------|
| 文渊阁 | 提升任务知识储备,提高情报与知识任务成功率 |
| 枢密院 | 提升调度效率 |
| 锦衣卫 | 强化风险发现,提高危机预警概率 |
| 营造司 | 解锁新工具与自动流程 |
| 市舶司 | 获得外部资源和稀有官员 |
| 司天监 | 预警未来事件 |

#### 5. 章节系统

| 章节 | 标题 | 解锁条件 | 新增内容 |
|------|------|----------|----------|
| 第一章 | 开朝 | 初始 | 6位初始官员 |
| 第二章 | 中兴 | 完成3任务 | 吏部、礼部官员 |
| 第三章 | 鼎盛 | 完成6任务 | 兵部、刑部侍郎 |
| 第四章 | 裂变 | 完成10任务 | 内阁、自动化规则 |
| 第五章 | 王朝分流 | 完成15任务 | 多结局分支 |

### MVP功能

- ✅ 完整主循环 (下旨→审议→执行→奖励)
- ✅ 21名完整官员体系
- ✅ 三省六部系统
- ✅ 派系系统基础版
- ✅ 官员协作/冲突机制
- ✅ 任务编排与奏折系统
- ✅ 官员成长与关系基础版
- ✅ 首屏大殿场景
- ✅ 3个建筑
- ✅ 20个事件
- ✅ 2章主线

---

## 开发指南

### 后端开发

#### 运行测试

```bash
cd src/backend
uv run pytest
```

#### 代码格式化

```bash
uv run ruff format .
```

#### 添加新的Agent

1. 在 `app/agents/` 创建新的Agent文件
2. 继承 `base.py` 中的基础Agent类
3. 在 `app/graph/` 中集成到工作流

### 前端开发

#### 构建生产版本

```bash
cd src/frontend/Lobster-Dynasty-v3
npm run build
```

#### 添加新组件

1. 在 `src/app/components/` 创建组件文件
2. 使用 `useGame()` 获取游戏状态
3. 遵循现有组件的命名和结构规范

#### 添加新功能

1. 在 `gameData.ts` 添加配置数据
2. 在 `GameContext.tsx` 添加状态和方法
3. 创建对应的UI组件
4. 在 `MainPage.tsx` 中引入组件

### 环境变量

#### 后端 (.env)

```env
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///./lobster_dynasty.db
MODELSCOPE_API_KEY=your-api-key
QWEN_MODEL_NAME=Qwen/Qwen3.5-122B-A10B
```

#### 前端 (.env)

```env
VITE_API_BASE=http://localhost:8000
```

---

## 相关链接

- 📖 [PRD/GDD文档](docs/《龙虾王朝》-PRD-GDD-v3.5版-精简版.md)
- 🎨 [Figma设计稿](https://www.figma.com/design/l5xzRFT50MYga60ERDCqFF/Lobster-Dynasty-v3)
- 🔧 [后端README](src/backend/README.md)
- 💻 [前端README](src/frontend/Lobster-Dynasty-v3/README.md)
- 🤖 [LangChain文档](https://www.langchain.com/)
- ⚡ [FastAPI文档](https://fastapi.tiangolo.com/)

---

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

---

## 贡献指南

欢迎贡献代码、报告问题或提出建议!

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

## 联系方式

如有问题或建议,请通过以下方式联系:

- 提交 Issue
- 发送邮件至项目维护者

---

**🎮 祝您在龙虾王朝的治理之路上一帆风顺!**
