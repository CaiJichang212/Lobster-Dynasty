import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import {
  Official, Task, GameEvent, Building, TaskPhase, TaskGrade,
  INITIAL_OFFICIALS, INITIAL_RESOURCES, SAMPLE_TASKS, GAME_EVENTS, BUILDINGS,
  calculateTaskScore, getGrade, MEMORIAL_TEMPLATES,
  CHAPTER2_OFFICIALS, CHAPTER2_UNLOCK_THRESHOLD,
  CHAPTER3_OFFICIALS, CHAPTER3_UNLOCK_THRESHOLD,
  CHAPTER4_UNLOCK_THRESHOLD, CHAPTER5_UNLOCK_THRESHOLD,
  CHAPTER_CONFIGS, ChapterConfig,
  AutomationRule, AUTOMATION_RULES,
} from '../data/gameData';
import { StorageManager, ApiManager, SaveData, AuthData } from '../utils/storage';

export interface MemorialRecord {
  id: string;
  taskTitle: string;
  grade: TaskGrade;
  score: number;
  goldChange: number;
  prestigeChange: number;
  summary: string;
  timestamp: string;
  phase: string;
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  icon?: string;
}

interface GameState {
  resources: typeof INITIAL_RESOURCES;
  officials: Official[];
  tasks: Task[];
  activeTask: Task | null;
  activeEvent: GameEvent | null;
  selectedOfficial: Official | null;
  memorials: MemorialRecord[];
  notifications: Notification[];
  gamePhase: 'intro' | 'playing' | 'crisis';
  chapter: number;
  completedTaskCount: number;
  showTaskFlow: boolean;
  showBuildings: boolean;
  showMemorial: boolean;
  showEncyclopedia: boolean;
  showChapterUnlock: boolean;
  showReplay: boolean;
  showRoster: boolean;
  showAutomation: boolean;
  replayMemorial: MemorialRecord | null;
  buildings: Building[];
  automationRules: AutomationRule[];
  officialAssignments: {
    planning: string | null;
    review: string | null;
    execution: string | null;
  };
  auth: AuthData;
  isSyncing: boolean;
  lastSaveTime: number | null;
}

interface GameContextType extends GameState {
  issueEdict: (text: string) => void;
  submitPlan: (planIndex: number, officialId: string) => void;
  approveReview: (officialId: string) => void;
  rejectReview: () => void;
  startExecution: (officialId: string) => void;
  approveExecution: () => void;
  handleEventOption: (optionIndex: number) => void;
  selectOfficial: (official: Official | null) => void;
  closeTaskFlow: () => void;
  openTaskFlow: (task: Task) => void;
  setShowBuildings: (v: boolean) => void;
  setShowMemorial: (v: boolean) => void;
  setShowEncyclopedia: (v: boolean) => void;
  setShowChapterUnlock: (v: boolean) => void;
  setShowRoster: (v: boolean) => void;
  setShowAutomation: (v: boolean) => void;
  openReplay: (memorial?: MemorialRecord) => void;
  closeReplay: () => void;
  upgradeBuilding: (id: string) => void;
  dismissNotification: (id: string) => void;
  skipToIdle: () => void;
  advanceChapter: (targetChapter?: number) => void;
  advanceDay: () => void;
  toggleAutomationRule: (id: string) => void;
  unlockAutomationRule: (id: string) => void;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  saveGame: () => void;
  loadGame: () => boolean;
  syncToServer: () => Promise<boolean>;
  syncFromServer: () => Promise<boolean>;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [resources, setResources] = useState({ ...INITIAL_RESOURCES });
  const [officials, setOfficials] = useState<Official[]>(INITIAL_OFFICIALS);
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [activeEvent, setActiveEvent] = useState<GameEvent | null>(null);
  const [selectedOfficial, setSelectedOfficial] = useState<Official | null>(null);
  const [memorials, setMemorials] = useState<MemorialRecord[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [gamePhase, setGamePhase] = useState<'intro' | 'playing' | 'crisis'>('playing');
  const [chapter, setChapter] = useState(1);
  const [completedTaskCount, setCompletedTaskCount] = useState(0);
  const [showTaskFlow, setShowTaskFlow] = useState(false);
  const [showBuildings, setShowBuildings] = useState(false);
  const [showMemorial, setShowMemorial] = useState(false);
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [showChapterUnlock, setShowChapterUnlock] = useState(false);
  const [showReplay, setShowReplay] = useState(false);
  const [showRoster, setShowRoster] = useState(false);
  const [showAutomation, setShowAutomation] = useState(false);
  const [replayMemorial, setReplayMemorial] = useState<MemorialRecord | null>(null);
  const [buildings, setBuildings] = useState<Building[]>(BUILDINGS);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(AUTOMATION_RULES);
  const [officialAssignments, setOfficialAssignments] = useState<{
    planning: string | null;
    review: string | null;
    execution: string | null;
  }>({ planning: null, review: null, execution: null });
  
  const [auth, setAuth] = useState<AuthData>(StorageManager.loadAuth());
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<number | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifId = useRef(0);
  const chapter2Triggered = useRef(false);
  const chapter3Triggered = useRef(false);
  const chapter4Triggered = useRef(false);
  const chapter5Triggered = useRef(false);
  const chapterRef = useRef(1);
  const officialAssignmentsRef = useRef({ planning: null as string | null, review: null as string | null, execution: null as string | null });
  const officialsRef = useRef<Official[]>(INITIAL_OFFICIALS);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep officialsRef in sync
  useEffect(() => {
    officialsRef.current = officials;
  }, [officials]);

  // Keep chapterRef in sync with chapter state
  const setChapterAndRef = useCallback((v: number) => {
    chapterRef.current = v;
    setChapter(v);
  }, []);

  const addNotification = useCallback((message: string, type: Notification['type'], icon?: string) => {
    const id = String(++notifId.current);
    setNotifications(prev => [...prev, { id, message, type, icon }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // ─────────────────────────────────────────────────────────────
  // 持久化相关方法
  // ─────────────────────────────────────────────────────────────
  
  const saveGame = useCallback(() => {
    const saveData: SaveData = {
      version: '1.0.0',
      timestamp: Date.now(),
      resources,
      officials,
      tasks,
      memorials,
      chapter,
      completedTaskCount,
      buildings,
      automationRules,
      gamePhase,
    };
    StorageManager.saveGame(saveData);
    setLastSaveTime(Date.now());
  }, [resources, officials, tasks, memorials, chapter, completedTaskCount, buildings, automationRules, gamePhase]);

  const loadGame = useCallback((): boolean => {
    const saveData = StorageManager.loadGame();
    if (saveData) {
      setResources(saveData.resources);
      setOfficials(saveData.officials);
      setTasks(saveData.tasks);
      setMemorials(saveData.memorials);
      setChapterAndRef(saveData.chapter);
      setCompletedTaskCount(saveData.completedTaskCount);
      setBuildings(saveData.buildings);
      setAutomationRules(saveData.automationRules);
      setGamePhase(saveData.gamePhase);
      
      // 更新章节触发器
      if (saveData.completedTaskCount >= CHAPTER2_UNLOCK_THRESHOLD) chapter2Triggered.current = true;
      if (saveData.completedTaskCount >= CHAPTER3_UNLOCK_THRESHOLD) chapter3Triggered.current = true;
      if (saveData.completedTaskCount >= CHAPTER4_UNLOCK_THRESHOLD) chapter4Triggered.current = true;
      if (saveData.completedTaskCount >= CHAPTER5_UNLOCK_THRESHOLD) chapter5Triggered.current = true;
      
      addNotification('📂 存档已加载', 'success', '✅');
      return true;
    }
    return false;
  }, [addNotification, setChapterAndRef]);

  const syncToServer = useCallback(async (): Promise<boolean> => {
    if (!auth.token) return false;
    setIsSyncing(true);
    try {
      const saveData: SaveData = {
        version: '1.0.0',
        timestamp: Date.now(),
        resources,
        officials,
        tasks,
        memorials,
        chapter,
        completedTaskCount,
        buildings,
        automationRules,
        gamePhase,
      };
      const result = await ApiManager.saveGameToServer(auth.token, saveData);
      if (result.success) {
        addNotification('☁️ 存档已同步到云端', 'success', '✅');
        return true;
      } else {
        addNotification(`同步失败: ${result.error}`, 'error', '❌');
        return false;
      }
    } finally {
      setIsSyncing(false);
    }
  }, [auth.token, resources, officials, tasks, memorials, chapter, completedTaskCount, buildings, automationRules, gamePhase, addNotification]);

  const syncFromServer = useCallback(async (): Promise<boolean> => {
    if (!auth.token) return false;
    setIsSyncing(true);
    try {
      const result = await ApiManager.loadGameFromServer(auth.token);
      if (result.success && result.data) {
        const saveData = result.data;
        setResources(saveData.resources);
        setOfficials(saveData.officials);
        setTasks(saveData.tasks);
        setMemorials(saveData.memorials);
        setChapterAndRef(saveData.chapter);
        setCompletedTaskCount(saveData.completedTaskCount);
        setBuildings(saveData.buildings);
        setAutomationRules(saveData.automationRules);
        setGamePhase(saveData.gamePhase);
        
        StorageManager.saveGame(saveData);
        addNotification('☁️ 云端存档已加载', 'success', '✅');
        return true;
      } else {
        addNotification(`加载失败: ${result.error}`, 'error', '❌');
        return false;
      }
    } finally {
      setIsSyncing(false);
    }
  }, [auth.token, addNotification, setChapterAndRef]);

  const login = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const result = await ApiManager.login(username, password);
    if (result.success && result.token) {
      const authData: AuthData = { token: result.token, username, isLoggedIn: true };
      setAuth(authData);
      StorageManager.saveAuth(authData);
      addNotification(`欢迎回来，${username}！`, 'success', '👋');
      return { success: true };
    }
    return { success: false, error: result.error };
  }, [addNotification]);

  const register = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const result = await ApiManager.register(username, password);
    if (result.success) {
      addNotification('注册成功，请登录', 'success', '✅');
      return { success: true };
    }
    return { success: false, error: result.error };
  }, [addNotification]);

  const logout = useCallback(() => {
    setAuth({ token: null, username: null, isLoggedIn: false });
    StorageManager.clearAuth();
    addNotification('已退出登录', 'info', '👋');
  }, [addNotification]);

  const resetGame = useCallback(() => {
    StorageManager.clearGame();
    setResources({ ...INITIAL_RESOURCES });
    setOfficials(INITIAL_OFFICIALS);
    setTasks(SAMPLE_TASKS);
    setMemorials([]);
    setChapterAndRef(1);
    setCompletedTaskCount(0);
    setBuildings(BUILDINGS);
    setAutomationRules(AUTOMATION_RULES);
    setGamePhase('playing');
    chapter2Triggered.current = false;
    chapter3Triggered.current = false;
    chapter4Triggered.current = false;
    chapter5Triggered.current = false;
    addNotification('游戏已重置', 'info', '🔄');
  }, [addNotification, setChapterAndRef]);

  // 初始化时加载存档
  useEffect(() => {
    const loaded = loadGame();
    if (!loaded) {
      console.log('[Game] No save data found, starting new game');
    }
  }, [loadGame]);

  // 自动保存（防抖）
  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveGame();
    }, 2000);
    
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [resources, officials, tasks, memorials, chapter, completedTaskCount, buildings, saveGame]);

  // 页面关闭前保存
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveGame();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [saveGame]);

  const applyResourceDelta = useCallback((delta: Partial<typeof INITIAL_RESOURCES>) => {
    setResources(prev => {
      const next = { ...prev };
      if (delta.gold !== undefined) next.gold = Math.max(0, prev.gold + delta.gold);
      if (delta.decree !== undefined) next.decree = Math.max(0, Math.min(prev.maxDecree, prev.decree + delta.decree));
      if (delta.prestige !== undefined) next.prestige = Math.max(0, prev.prestige + delta.prestige);
      if (delta.tech !== undefined) next.tech = Math.max(0, prev.tech + delta.tech);
      if (delta.supply !== undefined) next.supply = Math.max(0, prev.supply + delta.supply);
      if (delta.stability !== undefined) next.stability = Math.max(0, Math.min(100, prev.stability + delta.stability));
      return next;
    });
  }, []);

  const generatePlans = useCallback((task: Task) => {
    return [
      {
        id: 'plan-a',
        title: '稳健方案',
        description: '按部就班，稳步推进，风险最低但耗时稍长。',
        steps: [
          '中书省拟定详细规划',
          '门下省全面审议风险',
          '尚书省调配各部协作',
          '礼部负责对外沟通',
          '户部核算资源消耗',
        ],
        goldCost: task.complexity * 8,
        supplyCost: task.complexity * 3,
        riskNote: '风险可控，预计成功率 85%',
        estimatedTime: task.duration,
      },
      {
        id: 'plan-b',
        title: '快速推进方案',
        description: '压缩流程，优先时效，适合紧急任务，但风险略高。',
        steps: [
          '中书省简化规划',
          '尚书省直接派工执行',
          '各部同步协作',
        ],
        goldCost: task.complexity * 6,
        supplyCost: task.complexity * 5,
        riskNote: '效率 +20%，但风险上升 15%',
        estimatedTime: Math.floor(task.duration * 0.75),
      },
      {
        id: 'plan-c',
        title: '高风险高收益方案',
        description: '大胆出击，押注最佳结果，可能获得额外奖励或彻底失败。',
        steps: [
          '直接调用精英官员',
          '跳过常规审议',
          '全力冲刺目标',
        ],
        goldCost: task.complexity * 5,
        supplyCost: task.complexity * 8,
        riskNote: '成功率 60%，成功奖励 +50%，失败损失翻倍',
        estimatedTime: Math.floor(task.duration * 0.5),
      },
    ];
  }, []);

  const issueEdict = useCallback((text: string) => {
    if (resources.decree <= 0) {
      addNotification('政令值不足，今日已无法再发圣旨！', 'error', '⚠️');
      return;
    }
    if (!text.trim()) {
      addNotification('圣旨不可为空，请拟定旨意！', 'warning', '📜');
      return;
    }

    applyResourceDelta({ decree: -1 });

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: text.length > 20 ? text.slice(0, 20) + '…' : text,
      description: text,
      priority: 'important',
      complexity: Math.ceil(Math.random() * 3) as 1 | 2 | 3 | 4 | 5,
      riskLevel: Math.ceil(Math.random() * 3) as 1 | 2 | 3 | 4 | 5,
      timeLimit: 'normal',
      requiredDepts: ['zhongshu', 'menxia', 'shangshu'],
      goldReward: 60 + Math.floor(Math.random() * 80),
      prestigeReward: 5 + Math.floor(Math.random() * 10),
      expReward: 18 + Math.floor(Math.random() * 20),
      duration: 60 + Math.floor(Math.random() * 60),
      phase: 'planning',
      plans: [],
    };

    newTask.plans = generatePlans(newTask);
    // Reset assignments for this new edict task
    setOfficialAssignments({ planning: null, review: null, execution: null });
    officialAssignmentsRef.current = { planning: null, review: null, execution: null };
    setActiveTask(newTask);
    setShowTaskFlow(true);
    addNotification('圣旨已发！请指派中书省官员拟定方案……', 'info', '📜');
  }, [resources.decree, applyResourceDelta, addNotification, generatePlans]);

  const openTaskFlow = useCallback((task: Task) => {
    const taskWithPlans = { ...task, phase: 'planning' as TaskPhase, plans: generatePlans(task) };
    setActiveTask(taskWithPlans);
    setShowTaskFlow(true);
    // Reset assignments for this new task
    setOfficialAssignments({ planning: null, review: null, execution: null });
    officialAssignmentsRef.current = { planning: null, review: null, execution: null };
    applyResourceDelta({ decree: -1 });
    addNotification(`已接取任务：${task.title}`, 'info', '📜');
  }, [generatePlans, applyResourceDelta, addNotification]);

  const closeTaskFlow = useCallback(() => {
    setShowTaskFlow(false);
    setActiveTask(null);
    setOfficialAssignments({ planning: null, review: null, execution: null });
    officialAssignmentsRef.current = { planning: null, review: null, execution: null };
  }, []);

  const submitPlan = useCallback((planIndex: number, planningOfficialId: string) => {
    if (!activeTask) return;
    const plan = activeTask.plans![planIndex];
    applyResourceDelta({ gold: -plan.goldCost, supply: -plan.supplyCost });
    officialAssignmentsRef.current = { ...officialAssignmentsRef.current, planning: planningOfficialId };
    setOfficialAssignments(prev => ({ ...prev, planning: planningOfficialId }));
    setActiveTask(prev => prev ? { ...prev, phase: 'review' } : null);
    const planOfficial = officialsRef.current.find(o => o.id === planningOfficialId);
    addNotification(`${planOfficial?.name ?? '中书省'}已拟定方案，呈交门下省审议！`, 'info', '🔍');
  }, [activeTask, applyResourceDelta, addNotification]);

  const approveReview = useCallback((reviewOfficialId: string) => {
    if (!activeTask) return;
    officialAssignmentsRef.current = { ...officialAssignmentsRef.current, review: reviewOfficialId };
    setOfficialAssignments(prev => ({ ...prev, review: reviewOfficialId }));
    setActiveTask(prev => prev ? { ...prev, phase: 'executing' } : null);
    const revOfficial = officialsRef.current.find(o => o.id === reviewOfficialId);
    addNotification(`${revOfficial?.name ?? '门下省'}审议通过！请指派尚书省官员发令执行。`, 'success', '✅');
  }, [activeTask, addNotification]);

  const completeTask = useCallback(() => {
    setActiveTask(prev => {
      if (!prev) return null;

      const assignments = officialAssignmentsRef.current;
      const allOfficials = officialsRef.current;
      const planOfficial = allOfficials.find(o => o.id === assignments.planning);
      const revOfficial = allOfficials.find(o => o.id === assignments.review);
      const execOfficial = allOfficials.find(o => o.id === assignments.execution);

      const planStat = (planOfficial?.planning ?? 50) / 100;
      const revStat = (revOfficial?.review ?? 50) / 100;
      const execStat = (execOfficial?.execution ?? 50) / 100;

      const quality = Math.min(100, Math.round(30 + planStat * 55 + Math.random() * 15));
      const speed = Math.min(100, Math.round(25 + execStat * 60 + Math.random() * 15));
      const risk = Math.min(100, Math.round(25 + revStat * 60 + Math.random() * 15));
      const efficiency = Math.min(100, Math.round(30 + ((planStat + execStat) / 2) * 55 + Math.random() * 15));
      const score = Math.round(quality * 0.4 + speed * 0.25 + risk * 0.2 + efficiency * 0.15);
      const grade = getGrade(score);

      const multiplier = grade === 'S' ? 1.3 : grade === 'A' ? 1.0 : grade === 'B' ? 1.0 : grade === 'C' ? 0.8 : 0.5;

      const goldGained = Math.floor(prev.goldReward * multiplier);
      const prestigeGained = Math.floor(prev.prestigeReward * multiplier);
      const expGained = Math.floor(prev.expReward * multiplier);

      setResources(r => ({
        ...r,
        gold: r.gold + goldGained,
        prestige: r.prestige + prestigeGained,
        stability: Math.min(100, r.stability + (grade === 'D' ? -5 : grade === 'C' ? -2 : 2)),
      }));

      setOfficials(officials => officials.map(o => {
        if (prev.requiredDepts.includes(o.role)) {
          const newExp = o.exp + expGained;
          const levelUp = newExp >= o.maxExp;
          return {
            ...o,
            busy: false,
            exp: levelUp ? newExp - o.maxExp : newExp,
            level: levelUp ? o.level + 1 : o.level,
            maxExp: levelUp ? Math.floor(50 * Math.pow(o.level + 1, 1.35)) : o.maxExp,
          };
        }
        return { ...o, busy: false };
      }));

      const gradeTemplate = MEMORIAL_TEMPLATES.find(t => t.grade === grade);
      const summary = gradeTemplate?.texts[Math.floor(Math.random() * gradeTemplate.texts.length)] || '';

      const memorial: MemorialRecord = {
        id: `mem-${Date.now()}`,
        taskTitle: prev.title,
        grade,
        score,
        goldChange: goldGained,
        prestigeChange: prestigeGained,
        summary,
        timestamp: new Date().toLocaleTimeString('zh-CN'),
        phase: '执行完毕',
      };
      setMemorials(m => [memorial, ...m]);

      setCompletedTaskCount(c => {
        const newCount = c + 1;
        
        // 检查所有章节解锁
        const currentChapter = chapterRef.current;
        
        // 第二章解锁（完成3个任务）
        if (newCount >= CHAPTER2_UNLOCK_THRESHOLD && currentChapter === 1 && !chapter2Triggered.current) {
          chapter2Triggered.current = true;
          setTimeout(() => setShowChapterUnlock(true), 2000);
        }
        
        // 第三章解锁（完成6个任务，当前在第二章）
        if (newCount >= CHAPTER3_UNLOCK_THRESHOLD && currentChapter === 2 && !chapter3Triggered.current) {
          chapter3Triggered.current = true;
          setTimeout(() => {
            setOfficials(prev => {
              const existingIds = new Set(prev.map(o => o.id));
              const newOfficials = CHAPTER3_OFFICIALS.filter(o => !existingIds.has(o.id));
              return [...prev, ...newOfficials];
            });
            const chapterConfig = CHAPTER_CONFIGS.find(c => c.id === 3);
            if (chapterConfig) {
              setBuildings(prev => prev.map(b => {
                if (chapterConfig.unlocks.buildings.includes(b.id)) {
                  return { ...b, unlocked: true, level: 1 };
                }
                return b;暗影机构
              }));
            }
            addNotification('🎊 第三章「朝堂风波」解锁！兵部、刑部侍郎及扩展机构官员入朝！', 'success', '👑');
            setChapterAndRef(3);
          }, 1500);
        }
        
        // 第四章解锁（完成10个任务）
        if (newCount >= CHAPTER4_UNLOCK_THRESHOLD && currentChapter === 3 && !chapter4Triggered.current) {
          chapter4Triggered.current = true;
          setTimeout(() => {
            const chapterConfig = CHAPTER_CONFIGS.find(c => c.id === 4);
            if (chapterConfig) {
              setBuildings(prev => prev.map(b => {
                if (chapterConfig.unlocks.buildings.includes(b.id)) {
                  return { ...b, unlocked: true, level: 1 };
                }
                return b;
              }));
              setAutomationRules(prev => prev.map(r => ({ ...r, unlocked: true })));
            }
            addNotification('🎊 第四章「制度改革」解锁！内阁制度开始酝酿，自动化规则全面开放！', 'success', '👑');
            setChapterAndRef(4);
          }, 1500);
        }
        
        // 第五章解锁（完成15个任务）
        if (newCount >= CHAPTER5_UNLOCK_THRESHOLD && currentChapter === 4 && !chapter5Triggered.current) {
          chapter5Triggered.current = true;
          setTimeout(() => {
            addNotification('🎊 第五章「王朝分流」解锁！皇帝必须做出最终抉择，集权、共治、还是放权？', 'success', '👑');
            setChapterAndRef(5);
          }, 1500);
        }
        
        return newCount;
      });

      const notifMsg = grade === 'S' || grade === 'A'
        ? `🎉 任务圆满完成！评级 ${grade}，获得金币 +${goldGained}，威望 +${prestigeGained}`
        : grade === 'D'
        ? `❌ 任务执行失败！评级 D，损失惨重，稳定度下降`
        : `✅ 任务完成，评级 ${grade}，获得金币 +${goldGained}`;
      addNotification(notifMsg, grade === 'D' ? 'error' : grade === 'S' || grade === 'A' ? 'success' : 'info');

      if (Math.random() < 0.4) {
        const evtPool = GAME_EVENTS.filter(e => e.type !== 'tutorial');
        const evt = evtPool[Math.floor(Math.random() * evtPool.length)];
        setTimeout(() => setActiveEvent(evt), 1500);
      }

      return { ...prev, phase: 'memorial', grade, score };
    });
  }, [addNotification]);

  const rejectReview = useCallback(() => {
    if (!activeTask) return;
    setActiveTask(prev => prev ? { ...prev, phase: 'planning' } : null);
    setOfficialAssignments(prev => ({ ...prev, planning: null }));
    officialAssignmentsRef.current = { ...officialAssignmentsRef.current, planning: null };
    addNotification('门下省已打回方案！请重新规划。', 'warning', '🔴');
    applyResourceDelta({ stability: -1 });
  }, [activeTask, addNotification, applyResourceDelta]);

  const startExecution = useCallback((executionOfficialId: string) => {
    if (!activeTask) return;
    officialAssignmentsRef.current = { ...officialAssignmentsRef.current, execution: executionOfficialId };
    setOfficialAssignments(prev => ({ ...prev, execution: executionOfficialId }));
    const execOfficial = officialsRef.current.find(o => o.id === executionOfficialId);

    setOfficials(prev => {
      const updated = prev.map(o =>
        activeTask.requiredDepts.includes(o.role) ? { ...o, busy: true } : o
      );
      officialsRef.current = updated;
      return updated;
    });

    addNotification(`${execOfficial?.name ?? '尚书省'}奉旨，六部全力运转！`, 'info', '⚡');

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      completeTask();
    }, Math.min(activeTask.duration * 500, 8000));
  }, [activeTask, addNotification, completeTask]);

  const approveExecution = useCallback(() => {
    closeTaskFlow();
    setTasks(prev => prev.filter(t => t.id !== activeTask?.id));
    // Reset assignments for next task
    setOfficialAssignments({ planning: null, review: null, execution: null });
    officialAssignmentsRef.current = { planning: null, review: null, execution: null };
  }, [closeTaskFlow, activeTask]);

  const handleEventOption = useCallback((optionIndex: number) => {
    if (!activeEvent) return;
    const option = activeEvent.options[optionIndex];
    const fx = option.effects;
    applyResourceDelta({
      gold: fx.gold,
      decree: fx.decree,
      prestige: fx.prestige,
      tech: fx.tech,
      supply: fx.supply,
      stability: fx.stability,
    });
    if (fx.officialRelation) {
      setOfficials(prev => prev.map(o =>
        o.id === fx.officialRelation!.id
          ? { ...o, emperorRelation: Math.max(0, Math.min(100, o.emperorRelation + fx.officialRelation!.value)) }
          : o
      ));
    }
    addNotification(`处置完毕：${option.label}`, 'info', '✅');
    setActiveEvent(null);
  }, [activeEvent, applyResourceDelta, addNotification]);

  const selectOfficial = useCallback((official: Official | null) => {
    setSelectedOfficial(official);
  }, []);

  const upgradeBuilding = useCallback((id: string) => {
    const building = buildings.find(b => b.id === id);
    if (!building || building.level >= building.maxLevel) return;
    const cost = {
      gold: building.baseCost.gold * (building.level + 1),
      tech: building.baseCost.tech * (building.level + 1),
    };
    if (resources.gold < cost.gold || resources.tech < cost.tech) {
      addNotification('资源不足，无法升级！', 'error', '⚠️');
      return;
    }
    applyResourceDelta({ gold: -cost.gold, tech: -cost.tech });
    setBuildings(prev => prev.map(b =>
      b.id === id ? { ...b, level: b.level + 1, unlocked: true } : b
    ));
    addNotification(`${building.name} 已升级至 Lv${building.level + 1}！`, 'success', '🏛️');
  }, [buildings, resources, applyResourceDelta, addNotification]);

  const skipToIdle = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    completeTask();
  }, [completeTask]);

  const advanceChapter = useCallback((targetChapter?: number) => {
    const nextChapter = targetChapter ?? (chapterRef.current + 1);
    const chapterConfig = CHAPTER_CONFIGS.find(c => c.id === nextChapter);
    
    if (!chapterConfig) {
      console.warn(`Chapter ${nextChapter} config not found`);
      return;
    }

    setChapterAndRef(nextChapter);
    setShowChapterUnlock(false);

    // 解锁官员
    if (nextChapter === 2) {
      setOfficials(prev => {
        const existingIds = new Set(prev.map(o => o.id));
        const newOfficials = CHAPTER2_OFFICIALS.filter(o => !existingIds.has(o.id));
        return [...prev, ...newOfficials];
      });
    } else if (nextChapter === 3) {
      setOfficials(prev => {
        const existingIds = new Set(prev.map(o => o.id));
        const newOfficials = CHAPTER3_OFFICIALS.filter(o => !existingIds.has(o.id));
        return [...prev, ...newOfficials];
      });
    }

    // 解锁建筑
    setBuildings(prev => prev.map(b => {
      if (chapterConfig.unlocks.buildings.includes(b.id)) {
        return { ...b, unlocked: true, level: b.level || 1 };
      }
      return b;
    }));

    // 解锁自动化规则（第4章）
    if (nextChapter >= 4) {
      setAutomationRules(prev => prev.map(r => ({ ...r, unlocked: true })));
    } else if (nextChapter === 2) {
      setAutomationRules(prev => prev.map(r =>
        r.cost === 0 ? { ...r, unlocked: true } : r
      ));
    }

    addNotification(`🎊 第${nextChapter}章「${chapterConfig.title}」已解锁！${chapterConfig.subtitle}`, 'success', '👑');
  }, [addNotification]);

  const openReplay = useCallback((memorial?: MemorialRecord) => {
    setReplayMemorial(memorial ?? null);
    setShowReplay(true);
  }, []);

  const closeReplay = useCallback(() => {
    setShowReplay(false);
    setReplayMemorial(null);
  }, []);

  const advanceDay = useCallback(() => {
    setResources(prev => {
      const newDay = prev.day + 1;
      const seasons = ['春', '夏', '秋', '冬'];
      const seasonIdx = Math.floor((newDay - 1) / 30) % 4;
      return {
        ...prev,
        day: newDay,
        season: seasons[seasonIdx],
        decree: prev.maxDecree,
        supply: Math.min(prev.supply + 5, 100),
      };
    });
    addNotification('🌅 新的一日开始，政令值已补满，粮饷小补！', 'info', '📅');
  }, [addNotification]);

  const toggleAutomationRule = useCallback((id: string) => {
    setAutomationRules(prev => prev.map(r =>
      r.id === id && r.unlocked ? { ...r, enabled: !r.enabled } : r
    ));
  }, []);

  const unlockAutomationRule = useCallback((id: string) => {
    const rule = automationRules.find(r => r.id === id);
    if (!rule || rule.unlocked) return;
    if (resources.tech < rule.cost) {
      addNotification('科技点不足，无法解锁此规则！', 'error', '⚠️');
      return;
    }
    applyResourceDelta({ tech: -rule.cost });
    setAutomationRules(prev => prev.map(r =>
      r.id === id ? { ...r, unlocked: true } : r
    ));
    addNotification(`「${rule.name}」已解锁！`, 'success', '✅');
  }, [automationRules, resources.tech, applyResourceDelta, addNotification]);

  return (
    <GameContext.Provider value={{
      resources, officials, tasks, activeTask, activeEvent, selectedOfficial,
      memorials, notifications, gamePhase, chapter, completedTaskCount,
      showTaskFlow, showBuildings, showMemorial, showEncyclopedia,
      showChapterUnlock, showReplay, replayMemorial, buildings,
      showRoster, showAutomation, automationRules, officialAssignments,
      auth, isSyncing, lastSaveTime,
      issueEdict, submitPlan, approveReview, rejectReview, startExecution, approveExecution,
      handleEventOption, selectOfficial, closeTaskFlow, openTaskFlow,
      setShowBuildings, setShowMemorial, setShowEncyclopedia, setShowChapterUnlock,
      setShowRoster, setShowAutomation,
      upgradeBuilding, dismissNotification, skipToIdle,
      advanceChapter, openReplay, closeReplay, advanceDay,
      toggleAutomationRule, unlockAutomationRule,
      login, register, logout, saveGame, loadGame, syncToServer, syncFromServer, resetGame,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}