# CLAUDE.md (V2 - 事实核验版)

## 项目配置
参见 [AGENTS.md](./AGENTS.md) 了解详细的项目指令、技术栈和编码规范。

## Claude特定扩展

### 游戏核心机制
- **任务流程**: 理解三省六部协作机制
  - 中书省(规划): 官员使用planning属性
  - 门下省(审议): 官员使用review属性
  - 尚书省(执行): 官员使用execution属性
  - 流程阶段: idle → planning → review → executing → memorial
- **资源系统**: 
  - 金币(gold): 任务奖励和消耗
  - 政令(decree): 发布圣旨消耗
  - 威望(prestige): 任务奖励
  - 科技(tech): 建筑升级和自动化解锁
  - 粮饷(supply): 任务消耗
  - 稳定度(stability): 0-100范围
- **官员系统**: 
  - 核心属性: planning(规划)、review(审议)、execution(执行)
  - 派系: conservative(保守)、reform(改革)、neutral(中立)
  - 关系: emperorRelation(皇帝关系度0-100)
- **章节解锁**: 
  - 完成任务数量触发新章节
  - CHAPTER2_UNLOCK_THRESHOLD = 3 (解锁吏部、礼部新官员)
  - CHAPTER3_UNLOCK_THRESHOLD = 6 (解锁兵部、刑部等8位新官员)

### 组件开发模式
- **模态框**: 使用Radix UI Dialog/Popover组件
  - 导入: `import { Dialog } from '@radix-ui/react-dialog'`
  - 动画: 使用Motion的AnimatePresence
- **动画**: 使用Motion库
  - 导入路径: `import { motion, AnimatePresence } from 'motion/react'`
  - 注意: 不是'framer-motion'，而是'motion/react'
- **状态管理**: 
  - 通过useGame() Hook访问GameContext
  - 不要直接修改状态，使用Context提供的方法
- **通知系统**: 使用addNotification(message, type, icon?)显示游戏消息
  - type: 'success' | 'warning' | 'error' | 'info'

### 常见任务
- **添加新官员**: 
  - 在gameData.ts中找到对应的CHAPTERX_OFFICIALS数组
  - CHAPTER2_OFFICIALS: 第二章官员(吏部、礼部)
  - CHAPTER3_OFFICIALS: 第三章官员(兵部、刑部等)
  - INITIAL_OFFICIALS: 初始官员
- **添加新任务**: 在SAMPLE_TASKS数组中添加Task对象
- **添加新事件**: 在GAME_EVENTS数组中添加GameEvent对象
- **添加新建筑**: 在BUILDINGS数组中添加Building对象

### 代码风格
- **注释**: 使用中文注释说明游戏逻辑
- **组件命名**: PascalCase (如OfficerPanel, TaskFlowModal)
- **函数命名**: camelCase (如issueEdict, submitPlan)
- **常量命名**: UPPER_SNAKE_CASE (如INITIAL_RESOURCES, SAMPLE_TASKS)
- **导出规范**: 
  - 组件使用命名导出: `export function ComponentName()`
  - App.tsx例外: 使用默认导出

### 测试要点
- **任务完整流程**: 发布圣旨 → 选择方案 → 审议 → 执行 → 评分
- **资源变化**: 金币消耗/奖励、政令消耗、威望变化
- **官员状态**: 忙碌状态(busy)、经验增长(exp)、等级提升(level)
- **UI响应**: 模态框打开/关闭、动画流畅性
- **章节解锁**: 完成3/6个任务后触发新章节

## 重要提示
- **游戏平衡性**: 不要过度增强玩家或削弱挑战
- **历史氛围**: 使用符合中国古代朝廷的术语和表达
- **用户体验**: 动画流畅、反馈及时、操作直观
- **代码一致性**: 遵循现有代码风格，保持命名规范统一

## 事实核验说明
本文档基于实际代码验证生成，已修正以下问题：
1. 明确了Motion库的正确导入路径'motion/react'
2. 详细说明了章节解锁机制和阈值
3. 补充了官员系统的详细属性说明
4. 明确了不同章节官员数组的名称
5. 补充了通知系统的类型定义
6. 明确了导出规范的例外情况
