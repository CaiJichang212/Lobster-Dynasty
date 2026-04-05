# AGENTS.md (V2 - 事实核验版)

## 项目概述
龙虾王朝(Lobster-Dynasty-v3)是一个基于React的中国古代朝廷模拟游戏。玩家扮演皇帝,通过发布圣旨、管理官员、处理任务来治理国家。游戏包含官员系统、任务流程、建筑升级、章节解锁等核心机制。

## 技术栈
- **框架**: React 18.3.1 + TypeScript
- **构建工具**: Vite 6.3.5
- **样式**: Tailwind CSS 4.1.12
- **UI组件**: Radix UI + Material UI (@mui/material 7.3.5)
- **动画**: Motion 12.23.24 (原framer-motion，导入路径为'motion/react')
- **路由**: React Router 7.13.0
- **状态管理**: React Context API + Hooks
- **其他重要依赖**: 
  - recharts 2.15.2 (图表库)
  - react-hook-form 7.55.0 (表单处理)
  - lucide-react 0.487.0 (图标库)

## 项目结构
```
src/app/
├── components/           # UI组件
│   ├── figma/           # Figma相关组件
│   │   └── ImageWithFallback.tsx
│   ├── ui/              # 基础UI组件(Radix UI封装)
│   │   ├── button.tsx, dialog.tsx, popover.tsx等
│   │   └── utils.ts (cn函数)
│   ├── PalaceStage.tsx      # 朝廷舞台
│   ├── OfficerPanel.tsx     # 官员面板
│   ├── TaskPanel.tsx        # 任务面板
│   ├── TaskFlowModal.tsx    # 任务流程模态框
│   ├── EventModal.tsx       # 事件模态框
│   └── 其他模态框和组件...
├── context/
│   └── GameContext.tsx  # 全局状态管理
├── data/
│   └── gameData.ts      # 游戏数据定义
├── pages/
│   └── MainPage.tsx     # 主页面
├── styles/
│   └── game.css         # 游戏样式
└── App.tsx              # 应用入口(使用默认导出)
```

## 命令
- `npm i` - 安装依赖
- `npm run dev` - 启动开发服务器
- `npm run build` - 生产构建

## 编码规范
- **组件**: 函数式组件 + React Hooks
- **类型定义**: 所有interface和type必须导出
- **性能优化**: 使用useCallback包装回调函数
- **组件拆分**: 每个模态框、面板独立文件
- **样式方案**: Tailwind CSS + 内联样式(复杂动画)
- **字体**: 'Noto Serif SC', 'SimSun', 'STSong', serif
- **导出规范**: 
  - 组件使用命名导出: `export function ComponentName()`
  - **例外**: App.tsx使用默认导出: `export default function App()`

## 架构说明
- **GameContext**: 全局状态管理(资源、官员、任务、事件等)
- **任务流程**: idle → planning → review → executing → memorial
- **三省六部**: 中书省(规划)、门下省(审议)、尚书省(执行)
- **章节系统**: 完成任务数量解锁新章节和新官员
  - CHAPTER2_UNLOCK_THRESHOLD = 3 (解锁第二章)
  - CHAPTER3_UNLOCK_THRESHOLD = 6 (解锁第三章)

## 边界规则
- 不要修改`src/app/data/gameData.ts`中的常量定义,除非明确要求
- 不要添加新的npm依赖,除非确实必要
- 优先使用命名导出,仅在入口文件使用默认导出
- 不要在组件中直接修改Context状态,必须通过Context提供的方法
- 不要删除现有的UI组件,除非明确要求

## 验证
- 运行`npm run build`确保无构建错误
- 检查TypeScript类型错误
- 测试游戏核心流程:发布圣旨 → 规划 → 审议 → 执行

## 事实核验说明
本文档基于实际代码验证生成，已修正以下问题：
1. 补充了项目结构的详细描述
2. 明确了Motion库的导入路径
3. 修正了命名导出规则的例外情况
4. 补充了重要依赖库信息
5. 明确了章节解锁阈值
