# 龙虾王朝 (Lobster Dynasty) - 前端

> 一款以中国古代朝廷为背景的策略模拟游戏，玩家扮演皇帝，通过颁布圣旨、调度官员、管理资源来治理王朝。

## 📖 目录

- [项目简介](#项目简介)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [功能模块](#功能模块)
- [组件说明](#组件说明)
- [状态管理](#状态管理)
- [数据持久化](#数据持久化)
- [API接口](#api接口)
- [开发指南](#开发指南)

## 项目简介

龙虾王朝是一款策略模拟游戏，玩家扮演一位刚刚登基的皇帝，需要：

- **颁布圣旨**: 通过自然语言描述政务目标
- **调度官员**: 三省六部官员各司其职，协同完成任务
- **管理资源**: 平衡国库、政令、威望、稳定度等核心资源
- **推进章节**: 随着政务完成，解锁新官员、新建筑、新功能

### 核心玩法

```
颁布圣旨 → 中书省规划 → 门下省审议 → 尚书省执行 → 任务结算
```

## 技术栈

| 技术 | 版本 | 说明 |
| --- | --- | --- |
| React | 18.3.1 | 前端框架 |
| TypeScript | 6.0.2 | 类型安全 |
| Vite | 6.3.5 | 构建工具 |
| Tailwind CSS | 4.1.12 | 样式框架 |
| Motion | 12.23.24 | 动画库 (原 Framer Motion) |
| Radix UI | - | 无障碍组件库 |
| Lucide React | 0.487.0 | 图标库 |
| Recharts | 2.15.2 | 图表库 |

## 项目结构

```
src/
├── app/
│   ├── api/                    # API 调用层
│   │   ├── auth.ts             # 认证 API
│   │   ├── client.ts           # HTTP 客户端配置
│   │   ├── game.ts             # 游戏 API
│   │   ├── task.ts             # 任务 API
│   │   └── websocket.ts        # WebSocket 连接
│   │
│   ├── components/             # UI 组件
│   │   ├── ui/                 # 基础 UI 组件 (Radix)
│   │   ├── figma/              # Figma 相关组件
│   │   ├── ResourceBar.tsx     # 资源栏
│   │   ├── OfficerPanel.tsx    # 官员面板
│   │   ├── TaskPanel.tsx       # 任务面板
│   │   ├── EdictInput.tsx      # 圣旨输入
│   │   ├── TaskFlowModal.tsx   # 任务流程弹窗
│   │   ├── EventModal.tsx      # 事件弹窗
│   │   ├── BuildingsModal.tsx  # 建筑弹窗
│   │   ├── MemorialModal.tsx   # 奏折弹窗
│   │   ├── LoginModal.tsx      # 登录弹窗
│   │   └── ...                 # 其他组件
│   │
│   ├── context/                # React Context
│   │   └── GameContext.tsx     # 游戏状态管理
│   │
│   ├── data/                   # 静态数据
│   │   └── gameData.ts         # 游戏配置数据
│   │
│   ├── pages/                  # 页面组件
│   │   └── MainPage.tsx        # 主页面
│   │
│   ├── styles/                 # 样式文件
│   │   └── game.css            # 游戏样式
│   │
│   ├── utils/                  # 工具函数
│   │   └── storage.ts          # 本地存储管理
│   │
│   └── App.tsx                 # 应用入口
│
├── styles/                     # 全局样式
│   ├── fonts.css               # 字体样式
│   ├── index.css               # 主样式入口
│   ├── tailwind.css            # Tailwind 配置
│   └── theme.css               # 主题变量
│
└── main.tsx                    # 渲染入口
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
cd src/frontend/Lobster-Dynasty-v3
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 查看应用。

### 构建生产版本

```bash
npm run build
```

## 功能模块

### 1. 资源系统

| 资源 | 说明 | 初始值 |
| --- | --- | --- |
| 💰 国库金 | 用于支付政务开支 | 300 |
| 📜 政令值 | 每日可颁布的圣旨数量 | 4 |
| ⭐ 威望 | 朝廷声望，影响官员忠诚 | 20 |
| ⚗️ 科技点 | 用于解锁自动化规则 | 0 |
| 🌾 军粮 | 军队供给 | 40 |
| 🏛️ 稳定度 | 朝廷稳定程度 | 70 |

### 2. 官员系统

游戏包含 **21位龙虾官员**，分为五大派系：

| 派系 | 代表官员 | 特点 |
| --- | --- | --- |
| 中书策划派 | 玄墨、墨诏 | 重全局设计、制度铺排 |
| 门下审议派 | 霜钳、玄鉴 | 重审核、纠偏、风控 |
| 尚书执行派 | 赤潮、持纲 | 重推进、效率、压进度 |
| 六部治理派 | 金算盘、裂甲、青机 | 重专业职能 |
| 暗影机构派 | 星衡、夜潮、海镜 | 预判未来、获取隐情 |

### 3. 任务流程

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   颁布圣旨   │ →  │  中书省规划   │ →  │  门下省审议   │ →  │  尚书省执行  │
│  (消耗政令)  │    │  (选择方案)   │    │  (通过/驳回) │    │  (等待完成)  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                ↓
                                                         ┌─────────────┐
                                                         │   任务结算   │
                                                         │ (评级/奖励)  │
                                                         └─────────────┘
```

### 4. 章节系统

| 章节 | 标题 | 解锁条件 | 新增内容 |
| --- | --- | --- | --- |
| 第一章 | 开朝 | 初始 | 6位初始官员 |
| 第二章 | 中兴 | 完成3任务 | 吏部、礼部官员 |
| 第三章 | 鼎盛 | 完成6任务 | 兵部、刑部侍郎 |
| 第四章 | 裂变 | 完成10任务 | 内阁、自动化规则 |
| 第五章 | 王朝分流 | 完成15任务 | 多结局分支 |

### 5. 建筑系统

| 建筑 | 效果 |
| --- | --- |
| 文渊阁 | 基础政务处理 |
| 工造司 | 工程类任务质量 +8% |
| 锦衣所 | 危机预警概率 +15% |
| 司天监 | 事件预知概率 +20% |
| 市舶司 | 贸易收益 +15% |
| 内阁 | 自动化规则解锁 |

## 组件说明

### 核心组件

#### ResourceBar
资源栏组件，显示当前资源状态和登录按钮。

```tsx
<ResourceBar />
```

#### OfficerPanel
官员面板，显示所有官员及其状态。

```tsx
<OfficerPanel />
```

#### TaskPanel
任务面板，显示当前进行中的任务。

```tsx
<TaskPanel />
```

#### EdictInput
圣旨输入组件，玩家在此输入政务目标。

```tsx
<EdictInput />
```

#### TaskFlowModal
任务流程弹窗，展示任务从规划到执行的全流程。

```tsx
<TaskFlowModal />
```

### 弹窗组件

| 组件 | 说明 |
| --- | --- |
| EventModal | 随机事件弹窗 |
| BuildingsModal | 建筑管理弹窗 |
| MemorialModal | 奏折记录弹窗 |
| LoginModal | 登录/注册弹窗 |
| ChapterUnlockModal | 章节解锁弹窗 |
| EncyclopediaModal | 百科全书弹窗 |
| FactionNetworkModal | 派系关系网络弹窗 |
| AutomationModal | 自动化规则弹窗 |

## 状态管理

游戏使用 React Context 进行状态管理，所有状态集中在 `GameContext.tsx`。

### 主要状态

```typescript
interface GameState {
  // 资源
  resources: typeof INITIAL_RESOURCES;
  
  // 官员
  officials: Official[];
  
  // 任务
  tasks: Task[];
  activeTask: Task | null;
  
  // 章节
  chapter: number;
  completedTaskCount: number;
  
  // 建筑
  buildings: Building[];
  
  // 认证
  auth: AuthData;
  
  // UI 状态
  showTaskFlow: boolean;
  showBuildings: boolean;
  // ...
}
```

### 使用方式

```tsx
import { useGame } from './context/GameContext';

function MyComponent() {
  const { resources, officials, chapter, login, saveGame } = useGame();
  
  return (
    <div>
      <p>国库金: {resources.gold}</p>
      <p>当前章节: 第{chapter}章</p>
    </div>
  );
}
```

## 数据持久化

### 本地存储 (localStorage)

游戏状态自动保存到浏览器本地存储：

- **自动保存**: 状态变化后 2 秒自动保存
- **自动加载**: 页面加载时自动恢复
- **页面关闭保存**: 关闭前自动保存

```typescript
// 手动保存
saveGame();

// 手动加载
loadGame();

// 重置游戏
resetGame();
```

### 云端同步

登录后可将存档同步到服务器：

```typescript
// 上传存档
await syncToServer();

// 下载存档
await syncFromServer();
```

## API接口

### 认证接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户 |

### 游戏接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | /api/game/new-game | 创建新游戏 |
| GET | /api/game/state | 获取游戏状态 |
| POST | /api/game/advance-day | 推进一天 |
| POST | /api/game/save | 保存游戏 |
| GET | /api/game/load | 加载游戏 |

### 任务接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | /api/task/issue-edict | 颁布圣旨 |
| POST | /api/task/submit-plan | 提交方案 |
| POST | /api/task/approve-review | 审议通过 |
| POST | /api/task/reject-review | 审议驳回 |
| POST | /api/task/start-execution | 开始执行 |
| POST | /api/task/complete | 完成任务 |

### 官员接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/officials | 获取官员列表 |
| GET | /api/officials/:id | 获取官员详情 |

## 开发指南

### 代码规范

- 使用 TypeScript 严格模式
- 组件使用函数式组件 + Hooks
- 样式使用 Tailwind CSS
- 动画使用 Motion 库

### 添加新组件

1. 在 `src/app/components/` 创建组件文件
2. 使用 `useGame()` 获取游戏状态
3. 遵循现有组件的命名和结构规范

### 添加新功能

1. 在 `gameData.ts` 添加配置数据
2. 在 `GameContext.tsx` 添加状态和方法
3. 创建对应的 UI 组件
4. 在 `MainPage.tsx` 中引入组件

### 环境变量

创建 `.env` 文件配置环境变量：

```env
VITE_API_BASE=http://localhost:8000
```

## 相关链接

- [后端项目](../../backend/README.md)
- [PRD文档](../../../docs/《龙虾王朝》-PRD-GDD-v3.5版-精简版.md)
- [Figma设计稿](https://www.figma.com/design/l5xzRFT50MYga60ERDCqFF/Lobster-Dynasty-v3)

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
