// 龙虾王朝 Game Data

export type OfficialRole = 'zhongshu' | 'menxia' | 'shangshu' | 'hubu' | 'gongbu' | 'xingbu' | 'libu' | 'rebu' | 'bingbu' | 'sitiangjian' | 'jinyiwei' | 'shiboxi';
export type TaskPhase = 'idle' | 'planning' | 'review' | 'executing' | 'memorial';
export type TaskGrade = 'S' | 'A' | 'B' | 'C' | 'D';
export type EventType = 'tutorial' | 'resource' | 'relation' | 'crisis' | 'positive';
export type TaskPriority = 'normal' | 'important' | 'urgent' | 'national';

export interface Official {
  id: string;
  name: string;
  title: string;
  role: OfficialRole;
  dept: string;
  rarity: 1 | 2 | 3 | 4 | 5;
  level: number;
  exp: number;
  maxExp: number;
  stamina: number;
  maxStamina: number;
  avatar: string;
  color: string;
  // Abilities
  planning: number;
  review: number;
  execution: number;
  riskControl: number;
  engineering: number;
  diplomacy: number;
  // Personality
  strictness: number;
  risk: number;
  loyalty: number;
  creativity: number;
  discipline: number;
  efficiency: number;
  // Relations
  emperorRelation: number;
  personality: string;
  description: string;
  dialogue: string[];
  faction: 'conservative' | 'reform' | 'neutral';
  busy: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  complexity: 1 | 2 | 3 | 4 | 5;
  riskLevel: 1 | 2 | 3 | 4 | 5;
  timeLimit: 'loose' | 'normal' | 'urgent';
  requiredDepts: OfficialRole[];
  goldReward: number;
  prestigeReward: number;
  expReward: number;
  duration: number; // seconds
  phase: TaskPhase;
  plans?: TaskPlan[];
  reviewComment?: string;
  grade?: TaskGrade;
  score?: number;
  timeRemaining?: number;
}

export interface TaskPlan {
  id: string;
  title: string;
  description: string;
  steps: string[];
  goldCost: number;
  supplyCost: number;
  riskNote: string;
  estimatedTime: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  type: EventType;
  options: EventOption[];
  icon: string;
}

export interface EventOption {
  label: string;
  description: string;
  effects: Partial<{
    gold: number;
    decree: number;
    prestige: number;
    tech: number;
    supply: number;
    stability: number;
    officialRelation: { id: string; value: number };
    newEvent?: string;
  }>;
}

export interface Building {
  id: string;
  name: string;
  description: string;
  effect: string;
  unlockCond: string;
  level: number;
  maxLevel: number;
  baseCost: { gold: number; tech: number };
  icon: string;
  unlocked: boolean;
}

export const INITIAL_OFFICIALS: Official[] = [
  {
    id: 'xuanmo',
    name: '玄墨',
    title: '中书令',
    role: 'zhongshu',
    dept: '中书省',
    rarity: 4,
    level: 3,
    exp: 48,
    maxExp: 145,
    stamina: 90,
    maxStamina: 100,
    avatar: '🦞',
    color: '#1abc9c',
    planning: 78,
    review: 55,
    execution: 40,
    riskControl: 62,
    engineering: 35,
    diplomacy: 48,
    strictness: 72,
    risk: 28,
    loyalty: 65,
    creativity: 45,
    discipline: 80,
    efficiency: 40,
    emperorRelation: 72,
    personality: '严谨、保守',
    description: '顶级规划官，任务拆解优雅，适合复杂任务。处事谨慎，步骤完整，有时略显迂腐。',
    dialogue: [
      '臣以为，此事须先梳理脉络，方可出策。',
      '计划须周全，一步之失，满盘皆错！',
      '臣已拟就三套方案，请陛下御览。',
      '此事大有风险，臣建议从长计议。',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'shuangqian',
    name: '霜钳',
    title: '门下侍中',
    role: 'menxia',
    dept: '门下省',
    rarity: 4,
    level: 3,
    exp: 60,
    maxExp: 145,
    stamina: 85,
    maxStamina: 100,
    avatar: '🦞',
    color: '#9b59b6',
    planning: 52,
    review: 82,
    execution: 35,
    riskControl: 80,
    engineering: 28,
    diplomacy: 40,
    strictness: 88,
    risk: 15,
    loyalty: 70,
    creativity: 30,
    discipline: 85,
    efficiency: 35,
    emperorRelation: 58,
    personality: '严苛、低冒险',
    description: '首席审核官，风险识别能力极强，常打回任务，有时令人心烦，但确实避免了不少翻车。',
    dialogue: [
      '此方案有三处漏洞，臣不敢轻易放行。',
      '陛下，此事风险极高，需三思而后行！',
      '臣已详查，方案可以通过，但须附加前提。',
      '规矩不能破，否则朝纲何在？',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'chichao',
    name: '赤潮',
    title: '尚书令',
    role: 'shangshu',
    dept: '尚书省',
    rarity: 4,
    level: 3,
    exp: 95,
    maxExp: 145,
    stamina: 100,
    maxStamina: 100,
    avatar: '🦞',
    color: '#e74c3c',
    planning: 45,
    review: 42,
    execution: 80,
    riskControl: 56,
    engineering: 40,
    diplomacy: 45,
    strictness: 45,
    risk: 65,
    loyalty: 75,
    creativity: 50,
    discipline: 70,
    efficiency: 82,
    emperorRelation: 80,
    personality: '高效、强执行',
    description: '执行总管，推进能力极强，善于救火。有时会牺牲质量换速度，但从不拖延。',
    dialogue: [
      '臣领旨！六部立刻行动！',
      '别废话，先干再说！',
      '时间就是战机，陛下请放心！',
      '事情已经安排妥当，随时可以开始。',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'jinsuanpan',
    name: '金算盘',
    title: '户部尚书',
    role: 'hubu',
    dept: '户部',
    rarity: 3,
    level: 2,
    exp: 70,
    maxExp: 95,
    stamina: 80,
    maxStamina: 95,
    avatar: '🦞',
    color: '#f39c12',
    planning: 50,
    review: 60,
    execution: 52,
    riskControl: 63,
    engineering: 35,
    diplomacy: 50,
    strictness: 60,
    risk: 25,
    loyalty: 68,
    creativity: 35,
    discipline: 75,
    efficiency: 65,
    emperorRelation: 65,
    personality: '节俭、稳健',
    description: '资源与数据专家，对数字极为敏感，不愿批准高成本创新项目，但能精确控制财政。',
    dialogue: [
      '国库见底了！陛下，咱们得省着点！',
      '这项开支臣需要算一算……',
      '户部的账不能出错，臣担保准确无误。',
      '又要花钱？这次花了，下次从哪来？',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'qingji',
    name: '青机',
    title: '工部尚书',
    role: 'gongbu',
    dept: '工部',
    rarity: 3,
    level: 2,
    exp: 30,
    maxExp: 95,
    stamina: 75,
    maxStamina: 95,
    avatar: '🦞',
    color: '#2ecc71',
    planning: 58,
    review: 38,
    execution: 55,
    riskControl: 42,
    engineering: 82,
    diplomacy: 30,
    strictness: 30,
    risk: 75,
    loyalty: 55,
    creativity: 88,
    discipline: 40,
    efficiency: 60,
    emperorRelation: 70,
    personality: '创造、高波动',
    description: '研发与建造奇才，创意无限，有时沉迷新方案而耽误正事，但偶发"神来之笔"令人惊叹。',
    dialogue: [
      '臣有个新想法，或许可以……',
      '这项技术臣研究多年，终于可以试验了！',
      '工部正在全力赶工，不会让陛下失望！',
      '创新嘛，总有点风险，但值得一试！',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'lengren',
    name: '冷刃',
    title: '刑部尚书',
    role: 'xingbu',
    dept: '刑部',
    rarity: 3,
    level: 2,
    exp: 55,
    maxExp: 95,
    stamina: 90,
    maxStamina: 95,
    avatar: '🦞',
    color: '#95a5a6',
    planning: 40,
    review: 68,
    execution: 60,
    riskControl: 85,
    engineering: 32,
    diplomacy: 20,
    strictness: 85,
    risk: 20,
    loyalty: 82,
    creativity: 25,
    discipline: 90,
    efficiency: 55,
    emperorRelation: 62,
    personality: '纪律、强风控',
    description: '风险与纪律专家，忠诚度极高，执法严明，有时会造成官员士气波动，但朝纲整肃。',
    dialogue: [
      '臣已记录在案，等候陛下处置。',
      '规则不容逾越，臣将依法办理。',
      '刑部已介入调查，涉案人员皆有记录。',
      '臣建议严肃处理，以儆效尤。',
    ],
    faction: 'neutral',
    busy: false,
  },
];

export const INITIAL_RESOURCES = {
  gold: 300,
  decree: 4,
  maxDecree: 4,
  prestige: 20,
  tech: 0,
  supply: 40,
  stability: 70,
  day: 1,
  season: '春',
  hour: '辰时',
};

export const SAMPLE_TASKS: Task[] = [
  {
    id: 'task-haomao',
    title: '海贸使团来访',
    description: '番邦使团抵达沧海云京，欲商谈海贸协定。国库虽虚，但此机不可失。须在七日内谈成协议，但不可大幅让利。',
    priority: 'urgent',
    complexity: 3,
    riskLevel: 3,
    timeLimit: 'urgent',
    requiredDepts: ['zhongshu', 'menxia', 'shangshu', 'hubu'],
    goldReward: 140,
    prestigeReward: 15,
    expReward: 28,
    duration: 90,
    phase: 'idle',
  },
  {
    id: 'task-repair',
    title: '城墙修缮工程',
    description: '东城墙破损严重，工部申请拨款修缮，以防秋汛冲刷。此乃民生要务，不可拖延。',
    priority: 'important',
    complexity: 2,
    riskLevel: 1,
    timeLimit: 'normal',
    requiredDepts: ['gongbu', 'hubu'],
    goldReward: 60,
    prestigeReward: 5,
    expReward: 18,
    duration: 60,
    phase: 'idle',
  },
  {
    id: 'task-intel',
    title: '情报刺探任务',
    description: '邻邦有异动，需派人打探消息。此事须秘密进行，不可惊动对方。',
    priority: 'normal',
    complexity: 2,
    riskLevel: 3,
    timeLimit: 'normal',
    requiredDepts: ['xingbu'],
    goldReward: 45,
    prestigeReward: 3,
    expReward: 18,
    duration: 60,
    phase: 'idle',
  },
];

export const GAME_EVENTS: GameEvent[] = [
  {
    id: 'T01',
    title: '初登大宝',
    description: '朝廷残破，百废待兴。玄墨上前奏报：陛下，三省尚未完全运作，请先发布第一道圣旨，以振朝纲！',
    type: 'tutorial',
    icon: '👑',
    options: [
      {
        label: '接管朝廷',
        description: '正式开始执掌朝政',
        effects: { gold: 0, stability: 5 },
      },
    ],
  },
  {
    id: 'R01',
    title: '国库盘点',
    description: '金算盘急报：国库存银告急，已不足健康水位！请陛下定夺处置方案。',
    type: 'resource',
    icon: '💰',
    options: [
      {
        label: '节流裁员',
        description: '削减开支，稳健度过难关',
        effects: { gold: 40, stability: -2 },
      },
      {
        label: '向藩属借调',
        description: '借外力解燃眉之急，损耗威望',
        effects: { gold: 70, prestige: -3 },
      },
    ],
  },
  {
    id: 'C01',
    title: '码头突发失火',
    description: '港口突发大火！货仓烈焰冲天。工部和兵部同时请旨：陛下，如何处置？',
    type: 'crisis',
    icon: '🔥',
    options: [
      {
        label: '工部扑救',
        description: '出动工部匠师，以技术手段灭火',
        effects: { gold: -30, tech: 2 },
      },
      {
        label: '兵部封锁',
        description: '兵部封锁港口，阻止火势蔓延',
        effects: { supply: -15, stability: 2 },
      },
    ],
  },
  {
    id: 'S01',
    title: '中书与门下争论',
    description: '玄墨与霜钳就某项政务方案各持己见，争执不休，请陛下裁定！',
    type: 'relation',
    icon: '⚔️',
    options: [
      {
        label: '听从中书省',
        description: '支持玄墨方案，效率优先',
        effects: { stability: 1, officialRelation: { id: 'shuangqian', value: -3 } },
      },
      {
        label: '听从门下省',
        description: '支持霜钳审核，风控优先',
        effects: { officialRelation: { id: 'xuanmo', value: -3 } },
      },
      {
        label: '各打五十大板',
        description: '各方都要冷静，以和为贵',
        effects: { officialRelation: { id: 'xuanmo', value: -2 }, officialRelation2: { id: 'shuangqian', value: -2 } } as any,
      },
    ],
  },
  {
    id: 'P03',
    title: '百姓称颂',
    description: '坊间传来佳音，百姓对近日政务颇为满意，纷纷称颂皇恩浩荡！',
    type: 'positive',
    icon: '🎉',
    options: [
      {
        label: '接受称颂',
        description: '昭告天下，共享喜讯',
        effects: { prestige: 8, stability: 5 },
      },
    ],
  },
  {
    id: 'P01',
    title: '青机神来之笔',
    description: '青机在执行工程任务时突发灵感，提出了一个革命性的新方案！',
    type: 'positive',
    icon: '✨',
    options: [
      {
        label: '采用新法',
        description: '大胆采纳，高收益但有风险',
        effects: { tech: 5, prestige: 3 },
      },
      {
        label: '保守执行',
        description: '按原计划稳步推进',
        effects: {},
      },
    ],
  },
  // ── 新增 14 个事件 ─────────────────────────────────────────────
  {
    id: 'E002',
    title: '税银丢失',
    description: '户部急报：本月税银在押送途中不翼而飞，共计失银三十两，事关重大！',
    type: 'crisis',
    icon: '🪙',
    options: [
      {
        label: '刑部追查',
        description: '派冷刃彻查，可能找回，也可能引发连锁事件',
        effects: { stability: 2, gold: -10 },
      },
      {
        label: '户部内部核查',
        description: '低调处理，但国库受损',
        effects: { stability: -5, gold: -30 },
      },
    ],
  },
  {
    id: 'E004',
    title: '官员告假',
    description: '金算盘上书请假三日，称家中有事，处置如何？',
    type: 'relation',
    icon: '📋',
    options: [
      {
        label: '批准告假',
        description: '体恤下情，允许修养',
        effects: { officialRelation: { id: 'jinsuanpan', value: 5 } },
      },
      {
        label: '驳回请假',
        description: '政务当前，不容分心',
        effects: { stability: 1, officialRelation: { id: 'jinsuanpan', value: -5 } },
      },
    ],
  },
  {
    id: 'E005',
    title: '技术突破喜报',
    description: '工部奏报：匠师研发出新型机关装置，可大幅提升工程效率，请陛下定夺是否推广！',
    type: 'positive',
    icon: '⚙️',
    options: [
      {
        label: '全面推广',
        description: '大力推行新技术，科技点大增',
        effects: { tech: 8, prestige: 3 },
      },
      {
        label: '小范围试行',
        description: '先行试验，风险可控',
        effects: { tech: 4 },
      },
      {
        label: '列为机密',
        description: '保密研究，防止外泄',
        effects: { tech: 2, stability: 2 },
      },
    ],
  },
  {
    id: 'E007',
    title: '海贸机遇',
    description: '番邦商队至港，愿意以优惠条件与我朝互市，但须在三日内答复！',
    type: 'positive',
    icon: '⛵',
    options: [
      {
        label: '接受互市',
        description: '获取贸易收益，但需礼部接待',
        effects: { gold: 80, prestige: 5 },
      },
      {
        label: '谨慎谈判',
        description: '先摸底，不急于答复',
        effects: { gold: 30, prestige: 2 },
      },
      {
        label: '拒绝来访',
        description: '保守处置，不惹麻烦',
        effects: { prestige: -3 },
      },
    ],
  },
  {
    id: 'E008',
    title: '天象示警',
    description: '星衡上奏：近日观象台所测，五星聚于西方，古谱有载此为动乱之兆，请陛下定夺！',
    type: 'relation',
    icon: '🔭',
    options: [
      {
        label: '高度重视',
        description: '提前布防，加强稳定度',
        effects: { stability: 5, supply: -10 },
      },
      {
        label: '一并记录',
        description: '作为参考，维持现状',
        effects: { tech: 1 },
      },
    ],
  },
  {
    id: 'E009',
    title: '密报传来',
    description: '锦衣卫呈上密报：某官员似有异动，与外番商人私下往来频繁，情况不明。',
    type: 'crisis',
    icon: '🕵️',
    options: [
      {
        label: '深入调查',
        description: '秘密监视，掌握实证',
        effects: { stability: 3, prestige: -2 },
      },
      {
        label: '公开问询',
        description: '直接传唤，效率高但可能打草惊蛇',
        effects: { stability: -2, gold: 10 },
      },
      {
        label: '暂缓处理',
        description: '先存档观望，不轻举妄动',
        effects: {},
      },
    ],
  },
  {
    id: 'E010',
    title: '预算争议',
    description: '青机向户部申请追加工程预算，被金算盘断然驳回，双方僵持，请陛下裁决！',
    type: 'relation',
    icon: '💼',
    options: [
      {
        label: '支持工部追加',
        description: '允许追加，创新优先',
        effects: { tech: 5, gold: -60, officialRelation: { id: 'jinsuanpan', value: -3 } },
      },
      {
        label: '支持户部削减',
        description: '财政优先，控制预算',
        effects: { gold: 30, officialRelation: { id: 'qingji', value: -3 } },
      },
      {
        label: '各退一步',
        description: '折中处置，各方都不满意',
        effects: { gold: -20, tech: 2 },
      },
    ],
  },
  {
    id: 'E011',
    title: '礼仪之争',
    description: '丹诏与冷刃就某外交场合礼仪标准各执一词，互不相让，请陛下裁决！',
    type: 'relation',
    icon: '🏮',
    options: [
      {
        label: '维护体面礼仪',
        description: '以礼为先，外交形象优先',
        effects: { prestige: 5, officialRelation: { id: 'lengren', value: -2 } },
      },
      {
        label: '严守法度规程',
        description: '规则优先，不可因外交破例',
        effects: { stability: 3, officialRelation: { id: 'danzhao', value: -2 } },
      },
    ],
  },
  {
    id: 'E014',
    title: '人才举荐',
    description: '衡章上折举荐一位潜力非凡的年轻官员，称此人才干超群，可堪大用，是否采纳？',
    type: 'positive',
    icon: '🌟',
    options: [
      {
        label: '采纳举荐',
        description: '给予机会，或可获奇才',
        effects: { prestige: 3, officialRelation: { id: 'hengzhang', value: 5 } },
      },
      {
        label: '存档备查',
        description: '暂不录用，留待观察',
        effects: {},
      },
      {
        label: '驳回举荐',
        description: '规矩优先，不破编制',
        effects: { officialRelation: { id: 'hengzhang', value: -3 } },
      },
    ],
  },
  {
    id: 'E015',
    title: '外交风波',
    description: '礼部急报：外交接待出现重大失误，番邦使节已表示不满，须立即补救！',
    type: 'crisis',
    icon: '🚨',
    options: [
      {
        label: '礼部紧急补救',
        description: '丹诏亲自出面，圆场处置',
        effects: { prestige: -3, gold: -20, stability: 3 },
      },
      {
        label: '兵部施压',
        description: '以强硬姿态应对，或解决，或激化',
        effects: { supply: -15, prestige: -5, stability: -3 },
      },
    ],
  },
  {
    id: 'E016',
    title: '内部举报',
    description: '锦衣卫递上密折：有官员揭发同僚贪腐，情况尚待核实，如何处置？',
    type: 'crisis',
    icon: '📰',
    options: [
      {
        label: '立案调查',
        description: '以证据为先，追查到底',
        effects: { stability: 4, gold: 20 },
      },
      {
        label: '秘密处理',
        description: '低调解决，不闹大',
        effects: { stability: 1, prestige: -2 },
      },
      {
        label: '暂缓处置',
        description: '不急于表态，静观其变',
        effects: { stability: -2 },
      },
    ],
  },
  {
    id: 'E017',
    title: '贸易纠纷',
    description: '市舶司急报：与番商签订的贸易条款出现争议，对方要求重新谈判！',
    type: 'crisis',
    icon: '⚖️',
    options: [
      {
        label: '派海镜出面谈判',
        description: '以专业外务官处置，稳妥',
        effects: { gold: 30, prestige: 3 },
      },
      {
        label: '坚持原有条款',
        description: '强硬立场，或维持，或破裂',
        effects: { prestige: -5, gold: -20 },
      },
    ],
  },
  {
    id: 'E020',
    title: '庆典邀请',
    description: '周边各国邀请我朝参加盛大庆典，此乃提升国威之良机，但花费不菲！',
    type: 'positive',
    icon: '🎊',
    options: [
      {
        label: '盛大参与',
        description: '大派代表团，全力展示国威',
        effects: { gold: -80, prestige: 15, stability: 3 },
      },
      {
        label: '简单赴会',
        description: '派少数代表，保持礼数',
        effects: { gold: -20, prestige: 5 },
      },
      {
        label: '婉言推辞',
        description: '称国事繁忙，暂不出席',
        effects: { prestige: -3 },
      },
    ],
  },
];

export const BUILDINGS: Building[] = [
  {
    id: 'wenyuange',
    name: '文渊阁',
    description: '藏书万卷，知识宝库。提升情报与知识类任务成功率。',
    effect: '情报类任务成功率 +5%',
    unlockCond: '初始解锁',
    level: 1,
    maxLevel: 3,
    baseCost: { gold: 120, tech: 8 },
    icon: '📚',
    unlocked: true,
  },
  {
    id: 'shumiyuan',
    name: '枢密院',
    description: '调度中枢，运筹帷幄。提升六部调度效率，减少任务耗时。',
    effect: '任务调度耗时 -8%',
    unlockCond: '第一章末解锁',
    level: 1,
    maxLevel: 3,
    baseCost: { gold: 150, tech: 10 },
    icon: '⚙️',
    unlocked: true,
  },
  {
    id: 'gongzaosi',
    name: '工造司',
    description: '匠心研发，技术前沿。提升工程类任务质量，解锁自动化流程。',
    effect: '工程类任务质量 +8%',
    unlockCond: '第二章解锁',
    level: 0,
    maxLevel: 3,
    baseCost: { gold: 160, tech: 12 },
    icon: '🔧',
    unlocked: false,
  },
  {
    id: 'jinyisuo',
    name: '锦衣所',
    description: '暗卫密探，耳目遍布。提升危机预警概率，减少突发事件损失。',
    effect: '危机预警概率 +15%',
    unlockCond: '第二章解锁',
    level: 0,
    maxLevel: 3,
    baseCost: { gold: 180, tech: 14 },
    icon: '🕵️',
    unlocked: false,
  },
  {
    id: 'haimaosi',
    name: '海贸司',
    description: '贸易繁荣，财源广进。提升外交成功率，开拓财政来源。',
    effect: '外交任务奖励 +20%',
    unlockCond: '完成海贸任务后解锁',
    level: 0,
    maxLevel: 3,
    baseCost: { gold: 200, tech: 16 },
    icon: '⛵',
    unlocked: false,
  },
  {
    id: 'sitiangjian',
    name: '司天监',
    description: '观星测象，预知未来。定期提示即将发生的事件类型。',
    effect: '事件预警准确率 +25%',
    unlockCond: '科技点 ≥ 30',
    level: 0,
    maxLevel: 2,
    baseCost: { gold: 250, tech: 20 },
    icon: '🔭',
    unlocked: false,
  },
];

export const MEMORIAL_TEMPLATES = [
  {
    grade: 'S' as TaskGrade,
    texts: [
      '臣等奉旨行事，竭尽全力，终得圆满完成。六部协力，成效卓著，特呈奏折以报皇恩。',
      '此番政务，臣等殚精竭虑，成效超出预期。国威因此大振，特恭呈奏报。',
    ],
  },
  {
    grade: 'A' as TaskGrade,
    texts: [
      '臣等遵旨执行，任务已高质量完成。各部协作顺畅，资源消耗在控，请陛下查阅。',
    ],
  },
  {
    grade: 'B' as TaskGrade,
    texts: [
      '任务已按期完成，效果中规中矩。过程中遇到若干阻碍，已妥善处理，请陛下御览。',
    ],
  },
  {
    grade: 'C' as TaskGrade,
    texts: [
      '此次政务勉强完成，质量未达预期。臣等自责未能更好完成皇命，请陛下训示。',
    ],
  },
  {
    grade: 'D' as TaskGrade,
    texts: [
      '臣等惭愧，此次任务出现重大失误，未能完成皇命。敬请陛下降罪，臣等愿受处分。',
    ],
  },
];

export function getExpForLevel(level: number): number {
  return Math.floor(50 * Math.pow(level, 1.35));
}

export function calculateTaskScore(quality: number, speed: number, risk: number, efficiency: number): number {
  return Math.round(quality * 0.4 + speed * 0.25 + risk * 0.2 + efficiency * 0.15);
}

export function getGrade(score: number): TaskGrade {
  if (score >= 90) return 'S';
  if (score >= 75) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  return 'D';
}

export const GRADE_COLORS: Record<TaskGrade, string> = {
  S: '#ffd700',
  A: '#2ecc71',
  B: '#3498db',
  C: '#f39c12',
  D: '#e74c3c',
};

export const PRIORITY_LABELS: Record<string, string> = {
  normal: '普通',
  important: '重要',
  urgent: '紧急',
  national: '国运级',
};

export const PRIORITY_COLORS: Record<string, string> = {
  normal: '#95a5a6',
  important: '#3498db',
  urgent: '#e67e22',
  national: '#e74c3c',
};

// ─────────────────────────────────────────────────────────────
// 第二章解锁官员（完成 3 件政务后加入朝堂）
// ─────────────────────────────────────────────────────────────
export const CHAPTER2_OFFICIALS: Official[] = [
  {
    id: 'mozhu',
    name: '墨诏',
    title: '中书侍郎',
    role: 'zhongshu',
    dept: '中书省',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 95,
    maxStamina: 100,
    avatar: '🦞',
    color: '#2980b9',
    planning: 88,
    review: 68,
    execution: 62,
    riskControl: 70,
    engineering: 40,
    diplomacy: 74,
    strictness: 68,
    risk: 32,
    loyalty: 83,
    creativity: 70,
    discipline: 75,
    efficiency: 62,
    emperorRelation: 70,
    personality: '务实、细腻',
    description: '擅长把玄墨的大战略压成可执行文本，常被门下省抓字眼，但从不失手。',
    dialogue: [
      '臣已将方案细化，每一步皆可落地。',
      '文字的力量不可小觑，臣字斟句酌。',
      '此条陈已反复推敲，请陛下御览。',
      '门下省若有异议，臣随时备修。',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'xuanjian',
    name: '玄鉴',
    title: '门下侍郎',
    role: 'menxia',
    dept: '门下省',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 90,
    maxStamina: 100,
    avatar: '🦞',
    color: '#8e44ad',
    planning: 80,
    review: 88,
    execution: 56,
    riskControl: 85,
    engineering: 32,
    diplomacy: 62,
    strictness: 88,
    risk: 18,
    loyalty: 84,
    creativity: 48,
    discipline: 82,
    efficiency: 40,
    emperorRelation: 60,
    personality: '细致、审慎',
    description: '细节审议者，最会问"然后呢"，专从细部拆穿大而化之的说法。',
    dialogue: [
      '此处逻辑有漏，请中书省补全。',
      '陛下，然后呢？臣需要看到下一步。',
      '风险未充分评估，臣不敢轻易放行。',
      '细节决定成败，臣职责所在。',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'chigang',
    name: '持纲',
    title: '尚书左丞',
    role: 'shangshu',
    dept: '尚书省',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 88,
    maxStamina: 100,
    avatar: '🦞',
    color: '#c0392b',
    planning: 72,
    review: 60,
    execution: 86,
    riskControl: 72,
    engineering: 50,
    diplomacy: 50,
    strictness: 78,
    risk: 35,
    loyalty: 87,
    creativity: 42,
    discipline: 85,
    efficiency: 80,
    emperorRelation: 72,
    personality: '条理、稳健',
    description: '最擅长把杂乱政务理顺，是尚书省内部的总务枢纽，负责把各部真正接起来。',
    dialogue: [
      '臣已梳理各部职责，协调完毕。',
      '杂而不乱，臣保证流程顺畅。',
      '事务虽繁，但总有其序。',
      '臣已提前与各部沟通，静候执行。',
    ],
    faction: 'neutral',
    busy: false,
  },
  {
    id: 'hengzhang',
    name: '衡章',
    title: '吏部尚书',
    role: 'libu',
    dept: '吏部',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 85,
    maxStamina: 100,
    avatar: '🦞',
    color: '#16a085',
    planning: 84,
    review: 80,
    execution: 70,
    riskControl: 75,
    engineering: 38,
    diplomacy: 72,
    strictness: 80,
    risk: 28,
    loyalty: 86,
    creativity: 48,
    discipline: 82,
    efficiency: 68,
    emperorRelation: 68,
    personality: '秩序、资历',
    description: '用人讲秩序、资历与平衡，识人重制度而非潜力，官员调配一丝不苟。',
    dialogue: [
      '此职非资历深厚者不可担任。',
      '人事安排须顾全大局，臣已拟定方案。',
      '吏治清明，朝纲方可稳固。',
      '臣以制度为先，不徇私情。',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'shichao',
    name: '识潮',
    title: '吏部侍郎',
    role: 'libu',
    dept: '吏部',
    rarity: 2,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 92,
    maxStamina: 100,
    avatar: '🦞',
    color: '#1abc9c',
    planning: 78,
    review: 72,
    execution: 68,
    riskControl: 65,
    engineering: 42,
    diplomacy: 76,
    strictness: 72,
    risk: 40,
    loyalty: 80,
    creativity: 52,
    discipline: 70,
    efficiency: 65,
    emperorRelation: 64,
    personality: '潜力导向、灵活',
    description: '更重潜力和适配度，常被财务派嫌"不够稳"，但发掘人才有独到眼光。',
    dialogue: [
      '此人虽资历尚浅，但潜力惊人。',
      '用人须看适配，不拘一格方可育才。',
      '臣以为，此次安排更合适宜。',
      '潮水识势，臣亦如是。',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'danzhao',
    name: '丹诏',
    title: '礼部尚书',
    role: 'rebu',
    dept: '礼部',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 88,
    maxStamina: 100,
    avatar: '🦞',
    color: '#e74c3c',
    planning: 70,
    review: 58,
    execution: 68,
    riskControl: 55,
    engineering: 40,
    diplomacy: 94,
    strictness: 58,
    risk: 42,
    loyalty: 80,
    creativity: 72,
    discipline: 65,
    efficiency: 62,
    emperorRelation: 78,
    personality: '体面、从容',
    description: '最会把王朝说得体面，礼仪外交一流，对外表达与奏折包装无人能及。',
    dialogue: [
      '此事须先正名分，方可行之有道。',
      '外交之道，以礼为先，臣自当周旋之。',
      '王朝体面，臣竭力维护。',
      '这份奏折，臣已润色得当。',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'yujian',
    name: '玉简',
    title: '礼部侍郎',
    role: 'rebu',
    dept: '礼部',
    rarity: 2,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 90,
    maxStamina: 100,
    avatar: '🦞',
    color: '#e91e8c',
    planning: 68,
    review: 54,
    execution: 64,
    riskControl: 50,
    engineering: 36,
    diplomacy: 90,
    strictness: 54,
    risk: 45,
    loyalty: 79,
    creativity: 78,
    discipline: 60,
    efficiency: 58,
    emperorRelation: 72,
    personality: '文雅、善润色',
    description: '文雅润色者，擅长包装成果，会被风控系认为"太会说"，但深受外交好评。',
    dialogue: [
      '臣已将结果撰写成最佳表达。',
      '文辞之美，亦是王朝之力。',
      '此处措辞，臣以为可再雅化。',
      '外番使节，臣已妥善接待。',
    ],
    faction: 'reform',
    busy: false,
  },
];

// ─────────────────────────────────────────────────────────────
// 全员网络图数据（21 位官员 + 派系分组 + 协作/冲突关系）
// ─────────────────────────────────────────────────────────────

export interface OfficialNetNode {
  id: string;
  name: string;
  title: string;
  dept: string;
  color: string;
  faction: 'zhongshu_plan' | 'menxia_review' | 'shangshu_exec' | 'sixdept_gov' | 'extended';
  // 参数（来自文档）
  strategy: number;  // 谋略
  strictness: number; // 严苛
  execution: number; // 执行
  loyalty: number;   // 忠诚
  creativity: number; // 创造
  diplomacy: number;  // 外交
  personality: string;
  // 位置（固定在SVG 800×520坐标系中）
  x: number;
  y: number;
}

export const OFFICIALS_NET_NODES: OfficialNetNode[] = [
  // ── 中书策划派 ──────────────────────────────────────────
  { id:'xuanmo',   name:'玄墨', title:'中书令',     dept:'中书省', color:'#1abc9c',
    faction:'zhongshu_plan', strategy:95,strictness:72,execution:58,loyalty:82,creativity:76,diplomacy:70,
    personality:'大局观最强，先谋后动', x:80, y:80 },
  { id:'mozhu',    name:'墨诏', title:'中书侍郎',   dept:'中书省', color:'#2980b9',
    faction:'zhongshu_plan', strategy:88,strictness:68,execution:62,loyalty:83,creativity:70,diplomacy:74,
    personality:'擅长把战略压成可执行文本', x:145, y:125 },

  // ── 门下审议派 ──────────────────────────────────────────
  { id:'shuangqian', name:'霜钳', title:'侍中',     dept:'门下省', color:'#9b59b6',
    faction:'menxia_review', strategy:82,strictness:96,execution:50,loyalty:88,creativity:42,diplomacy:54,
    personality:'宁慢勿错，封驳到底', x:665, y:80 },
  { id:'xuanjian', name:'玄鉴', title:'门下侍郎',   dept:'门下省', color:'#8e44ad',
    faction:'menxia_review', strategy:80,strictness:88,execution:56,loyalty:84,creativity:48,diplomacy:62,
    personality:'细节审议者，最会问"然后呢"', x:735, y:125 },

  // ── 尚书执行派 ──────────────────────────────────────────
  { id:'chichao',  name:'赤潮', title:'尚书左仆射', dept:'尚书省', color:'#e74c3c',
    faction:'shangshu_exec', strategy:78,strictness:66,execution:96,loyalty:84,creativity:58,diplomacy:68,
    personality:'执行中枢，一切向推进负责', x:95, y:260 },
  { id:'chigang',  name:'持纲', title:'尚书左丞',   dept:'尚书省', color:'#c0392b',
    faction:'shangshu_exec', strategy:72,strictness:78,execution:86,loyalty:87,creativity:42,diplomacy:50,
    personality:'最擅长把杂乱政务理顺', x:165, y:315 },
  { id:'liejia',   name:'裂甲', title:'兵部尚书',   dept:'兵部',   color:'#d35400',
    faction:'shangshu_exec', strategy:64,strictness:62,execution:92,loyalty:83,creativity:50,diplomacy:45,
    personality:'危机中最值得丢出去顶住的人', x:85, y:378 },
  { id:'zhenzhe',  name:'震壳', title:'兵部侍郎',   dept:'兵部',   color:'#e67e22',
    faction:'shangshu_exec', strategy:58,strictness:52,execution:88,loyalty:81,creativity:46,diplomacy:40,
    personality:'快速突击型执行官', x:168, y:435 },

  // ── 六部治理派 ──────────────────────────────────────────
  // 吏部
  { id:'hengzhang',name:'衡章', title:'吏部尚书',   dept:'吏部',   color:'#16a085',
    faction:'sixdept_gov', strategy:84,strictness:80,execution:70,loyalty:86,creativity:48,diplomacy:72,
    personality:'用人讲秩序、资历与平衡', x:285, y:155 },
  { id:'shichao',  name:'识潮', title:'吏部侍郎',   dept:'吏部',   color:'#1abc9c',
    faction:'sixdept_gov', strategy:78,strictness:72,execution:68,loyalty:80,creativity:52,diplomacy:76,
    personality:'更重潜力和适配度', x:348, y:205 },
  // 户部
  { id:'jinsuanpan',name:'金算盘',title:'户部尚书', dept:'户部',   color:'#f39c12',
    faction:'sixdept_gov', strategy:88,strictness:74,execution:76,loyalty:85,creativity:40,diplomacy:66,
    personality:'一切先看账平不平', x:420, y:130 },
  { id:'yinchou',  name:'银筹', title:'户部侍郎',   dept:'户部',   color:'#d4ac0d',
    faction:'sixdept_gov', strategy:80,strictness:70,execution:72,loyalty:82,creativity:38,diplomacy:60,
    personality:'精于测算，极度反浪费', x:488, y:175 },
  // 礼部
  { id:'danzhao',  name:'丹诏', title:'礼部尚书',   dept:'礼部',   color:'#e74c3c',
    faction:'sixdept_gov', strategy:70,strictness:58,execution:68,loyalty:80,creativity:72,diplomacy:94,
    personality:'最会把王朝说得体面', x:550, y:150 },
  { id:'yujian',   name:'玉简', title:'礼部侍郎',   dept:'礼部',   color:'#e91e8c',
    faction:'sixdept_gov', strategy:68,strictness:54,execution:64,loyalty:79,creativity:78,diplomacy:90,
    personality:'文雅润色者，擅长包装成果', x:618, y:198 },
  // 刑部
  { id:'lengren',  name:'冷刃', title:'刑部尚书',   dept:'刑部',   color:'#95a5a6',
    faction:'sixdept_gov', strategy:76,strictness:94,execution:78,loyalty:90,creativity:34,diplomacy:38,
    personality:'法度高于人情', x:295, y:390 },
  { id:'tielv',    name:'铁律', title:'刑部侍郎',   dept:'刑部',   color:'#7f8c8d',
    faction:'sixdept_gov', strategy:70,strictness:90,execution:74,loyalty:88,creativity:28,diplomacy:30,
    personality:'负责把处罚真正落下去', x:360, y:445 },
  // 工部
  { id:'qingji',   name:'青机', title:'工部尚书',   dept:'工部',   color:'#2ecc71',
    faction:'sixdept_gov', strategy:82,strictness:46,execution:74,loyalty:72,creativity:96,diplomacy:44,
    personality:'最能发明，也最容易超预算', x:458, y:368 },
  { id:'qiaosun',  name:'巧榫', title:'工部侍郎',   dept:'工部',   color:'#27ae60',
    faction:'sixdept_gov', strategy:72,strictness:44,execution:80,loyalty:76,creativity:90,diplomacy:36,
    personality:'把点子做成实物的人', x:528, y:418 },

  // ── 暗影机构派 ──────────────────────────────────────────
  { id:'xingheng', name:'星衡', title:'司天监监正', dept:'司天监', color:'#3498db',
    faction:'extended', strategy:90,strictness:64,execution:42,loyalty:78,creativity:68,diplomacy:52,
    personality:'看趋势、看周期、看天时', x:715, y:265 },
  { id:'yechao',   name:'夜潮', title:'锦衣卫指挥使',dept:'锦衣卫',color:'#2c3e50',
    faction:'extended', strategy:74,strictness:86,execution:84,loyalty:79,creativity:40,diplomacy:48,
    personality:'隐线调查、秘报追踪、带威慑', x:685, y:355 },
  { id:'haijing',  name:'海镜', title:'市舶司提举', dept:'市舶司', color:'#00bcd4',
    faction:'extended', strategy:76,strictness:60,execution:72,loyalty:77,creativity:56,diplomacy:88,
    personality:'最懂贸易、番商与外部流通', x:720, y:445 },
];

export type RelationType = 'synergy' | 'conflict';
export interface OfficialRelation {
  from: string; // official id
  to: string;
  type: RelationType;
}

export const OFFICIAL_RELATIONS: OfficialRelation[] = [
  // 协作 (synergy)
  { from:'xuanmo',    to:'mozhu',      type:'synergy' },
  { from:'xuanmo',    to:'chichao',    type:'synergy' },
  { from:'xuanmo',    to:'hengzhang',  type:'synergy' },
  { from:'xuanmo',    to:'xingheng',   type:'synergy' },
  { from:'mozhu',     to:'danzhao',    type:'synergy' },
  { from:'mozhu',     to:'chigang',    type:'synergy' },
  { from:'mozhu',     to:'yujian',     type:'synergy' },
  { from:'shuangqian',to:'xuanjian',   type:'synergy' },
  { from:'shuangqian',to:'lengren',    type:'synergy' },
  { from:'shuangqian',to:'tielv',      type:'synergy' },
  { from:'shuangqian',to:'yechao',     type:'synergy' },
  { from:'xuanjian',  to:'lengren',    type:'synergy' },
  { from:'chichao',   to:'chigang',    type:'synergy' },
  { from:'chichao',   to:'liejia',     type:'synergy' },
  { from:'chichao',   to:'zhenzhe',    type:'synergy' },
  { from:'chichao',   to:'haijing',    type:'synergy' },
  { from:'chichao',   to:'qingji',     type:'synergy' },
  { from:'chigang',   to:'yinchou',    type:'synergy' },
  { from:'chigang',   to:'qiaosun',    type:'synergy' },
  { from:'hengzhang', to:'shichao',    type:'synergy' },
  { from:'shichao',   to:'haijing',    type:'synergy' },
  { from:'jinsuanpan',to:'yinchou',    type:'synergy' },
  { from:'jinsuanpan',to:'chigang',    type:'synergy' },
  { from:'jinsuanpan',to:'haijing',    type:'synergy' },
  { from:'danzhao',   to:'yujian',     type:'synergy' },
  { from:'danzhao',   to:'haijing',    type:'synergy' },
  { from:'liejia',    to:'zhenzhe',    type:'synergy' },
  { from:'liejia',    to:'yechao',     type:'synergy' },
  { from:'lengren',   to:'tielv',      type:'synergy' },
  { from:'qingji',    to:'qiaosun',    type:'synergy' },
  { from:'qingji',    to:'xingheng',   type:'synergy' },
  { from:'qiaosun',   to:'chigang',    type:'synergy' },
  { from:'xingheng',  to:'haijing',    type:'synergy' },

  // 冲突 (conflict)
  { from:'xuanmo',    to:'shuangqian', type:'conflict' },
  { from:'xuanmo',    to:'xuanjian',   type:'conflict' },
  { from:'xuanmo',    to:'yechao',     type:'conflict' },
  { from:'mozhu',     to:'xuanjian',   type:'conflict' },
  { from:'shuangqian',to:'chichao',    type:'conflict' },
  { from:'shuangqian',to:'qingji',     type:'conflict' },
  { from:'shuangqian',to:'liejia',     type:'conflict' },
  { from:'shuangqian',to:'zhenzhe',    type:'conflict' },
  { from:'xuanjian',  to:'chichao',    type:'conflict' },
  { from:'chichao',   to:'jinsuanpan', type:'conflict' },
  { from:'chigang',   to:'qingji',     type:'conflict' },
  { from:'chigang',   to:'liejia',     type:'conflict' },
  { from:'hengzhang', to:'jinsuanpan', type:'conflict' },
  { from:'hengzhang', to:'yechao',     type:'conflict' },
  { from:'shichao',   to:'yinchou',    type:'conflict' },
  { from:'jinsuanpan',to:'qingji',     type:'conflict' },
  { from:'jinsuanpan',to:'liejia',     type:'conflict' },
  { from:'yinchou',   to:'qingji',     type:'conflict' },
  { from:'yinchou',   to:'qiaosun',    type:'conflict' },
  { from:'danzhao',   to:'lengren',    type:'conflict' },
  { from:'danzhao',   to:'yechao',     type:'conflict' },
  { from:'yujian',    to:'lengren',    type:'conflict' },
  { from:'yujian',    to:'tielv',      type:'conflict' },
  { from:'lengren',   to:'qingji',     type:'conflict' },
  { from:'lengren',   to:'haijing',    type:'conflict' },
  { from:'tielv',     to:'qingji',     type:'conflict' },
  { from:'xingheng',  to:'liejia',     type:'conflict' },
  { from:'yechao',    to:'haijing',    type:'conflict' },
];

export const FACTION_META: Record<OfficialNetNode['faction'], { label: string; color: string; desc: string }> = {
  zhongshu_plan:  { label: '中书策划派', color: '#1abc9c', desc: '重全局设计、制度铺排、路线规划' },
  menxia_review:  { label: '门下审议派', color: '#9b59b6', desc: '重审核、纠偏、风控、封驳' },
  shangshu_exec:  { label: '尚书执行派', color: '#e74c3c', desc: '重推进、效率、压进度、解决问题' },
  sixdept_gov:    { label: '六部治理派', color: '#f39c12', desc: '重专业职能，内部分财政、礼法、工程三线' },
  extended:       { label: '暗影机构派', color: '#3498db', desc: '星衡预判未来 · 夜潮获取隐情 · 海镜打开外部资源' },
};

// ─────────────────────────────────────────────────────────────
// 政务回放步骤模板
// ─────────────────────────────────────────────────────────────
export interface ReplayStep {
  phase: '下旨' | '规划' | '审议' | '执行' | '结算';
  actor: string;
  action: string;
  detail: string;
  type: 'info' | 'success' | 'warning' | 'decision';
  delay: number; // ms
}

export function generateReplaySteps(taskTitle: string, grade: TaskGrade, score: number): ReplayStep[] {
  const isGood = grade === 'S' || grade === 'A';
  const isBad = grade === 'D';
  return [
    { phase:'下旨', actor:'龙虾皇帝', action:'颁布圣旨', detail:`"${taskTitle}"——皇帝下旨，交由三省处置。`, type:'info', delay:0 },
    { phase:'规划', actor:'玄墨（中书令）', action:'接旨拆解', detail:'中书省接旨，研拟可行方案……正在评估任务复杂度与资源需求。', type:'info', delay:900 },
    { phase:'规划', actor:'墨诏（中书侍郎）', action:'细化方案', detail:'将战略意图转化为三套可执行路径，附资源估算与步骤清单。', type:'info', delay:1800 },
    { phase:'审议', actor:'霜钳（侍中）', action:'门下审议', detail:isGood ? '经审议，方案逻辑严密，风险可控，附条件放行。' : isBad ? '门下省发现重大隐患，多处逻辑漏洞，强烈建议打回重拟！' : '方案基本可行，补充部分前置条件后批准执行。', type: isBad ? 'warning' : 'success', delay:2700 },
    { phase:'执行', actor:'赤潮（尚书左仆射）', action:'派工执行', detail:'尚书省调度六部，分配人手，正式进入执行阶段……', type:'info', delay:3600 },
    { phase:'执行', actor:'六部协作', action:'多部联动', detail:isGood ? '各部协作顺畅，进度超预期，质量控制到位。' : isBad ? '执行途中出现重大偏差，资源消耗超出预算，进度严重滞后。' : '执行过程中遇到若干阻碍，各部已妥善处理。', type: isBad ? 'warning' : isGood ? 'success' : 'info', delay:4600 },
    { phase:'结算', actor:'礼部（奏折撰写）', action:'呈交奏折', detail:`任务圆满结算，综合评分 ${score} 分，评级 ${grade}。` + (isGood ? ' 陛下圣明，朝廷同庆！' : isBad ? ' 臣等惭愧，愿接受处分。' : ' 政务已妥善完结，请陛下御览。'), type: isBad ? 'warning' : 'success', delay:5600 },
  ];
}

// ─────────────────────────────────────────────────────────────
// 章节配置系统
// ─────────────────────────────────────────────────────────────
export interface ChapterConfig {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  unlockThreshold: number;
  unlocks: {
    officials: string[];
    buildings: string[];
    features: string[];
  };
  narrative: string[];
}

export const CHAPTER_CONFIGS: ChapterConfig[] = [
  {
    id: 1,
    title: '开朝',
    subtitle: '残局登基',
    description: '玩家接管衰败的龙虾朝廷，国库空虚，官场散漫，只剩几名可用老臣。',
    unlockThreshold: 0,
    unlocks: {
      officials: ['xuanmo', 'mozhao', 'shuangqian', 'xuanjian', 'chichao', 'chigang'],
      buildings: ['wenyuange'],
      features: ['basic_task_flow'],
    },
    narrative: [
      '皇帝正在翻阅朝廷卷宗……',
      '三省运转逐渐恢复……',
      '朝廷初见起色……',
      '第一章正式开启！',
    ],
  },
  {
    id: 2,
    title: '中兴',
    subtitle: '六部初成',
    description: '解锁六部，朝政繁杂，外有商会、学宫、番邦、海盗，内有党争与技术路线分歧。',
    unlockThreshold: 3,
    unlocks: {
      officials: ['hengzhang', 'shichao', 'jinsuanpan', 'danzhao', 'yujian'],
      buildings: ['gongzaosi', 'jinyisuo'],
      features: ['multi_dept_collab', 'resource_pressure'],
    },
    narrative: [
      '皇帝正在翻阅朝廷卷宗……',
      '三省六部日渐成型……',
      '吏部、礼部新官员待命入朝……',
      '工造司与锦衣所竣工落成……',
      '第二章正式开启！',
    ],
  },
  {
    id: 3,
    title: '鼎盛',
    subtitle: '朝堂风波',
    description: '王朝进入高自动化时代，龙虾官员开始表现出更强自主性，玩家需面对"高效朝廷"和"可控朝廷"之间的取舍。',
    unlockThreshold: 6,
    unlocks: {
      officials: ['yinchou', 'liejia', 'zhenzhe', 'tielv', 'qiaosun', 'xingheng', 'yechao', 'haijing'],
      buildings: ['sitianjian', 'shiboxi'],
      features: ['faction_system', 'official_relations'],
    },
    narrative: [
      '朝廷运转日渐成熟……',
      '官员们开始形成派系……',
      '兵部、刑部侍郎入朝……',
      '司天监、锦衣卫、市舶司暗影机构落成……',
      '第三章「朝堂风波」正式开启！',
    ],
  },
  {
    id: 4,
    title: '裂变',
    subtitle: '制度改革',
    description: '某些官员因人格成长与派系关系变化出现对立，某些任务可由朝廷自行决策，但可能偏离皇帝意志。',
    unlockThreshold: 10,
    unlocks: {
      officials: [],
      buildings: ['neige'],
      features: ['automation_rules', 'high_risk_events', 'decision_branches'],
    },
    narrative: [
      '朝廷派系矛盾日益尖锐……',
      '改革派与保守派针锋相对……',
      '内阁制度开始酝酿……',
      '自动化规则全面解锁……',
      '第四章「制度改革」正式开启！',
    ],
  },
  {
    id: 5,
    title: '王朝分流',
    subtitle: '抉择时刻',
    description: '玩家治理路线分支，选择"集权""共治"或"放权自治"路线，多结局收束。',
    unlockThreshold: 15,
    unlocks: {
      officials: [],
      buildings: [],
      features: ['route_branches', 'multiple_endings', 'final_challenges'],
    },
    narrative: [
      '王朝走到了十字路口……',
      '皇帝必须做出最终抉择……',
      '集权、共治、还是放权？',
      '每一条路都将通向不同的未来……',
      '第五章「王朝分流」正式开启！',
    ],
  },
];

export const CHAPTER2_UNLOCK_THRESHOLD = 3;
export const CHAPTER3_UNLOCK_THRESHOLD = 6;
export const CHAPTER4_UNLOCK_THRESHOLD = 10;
export const CHAPTER5_UNLOCK_THRESHOLD = 15;

// ─────────────────────────────────────────────────────────────
// 第三章解锁官员（完成 6 件政务后加入朝堂）
// ─────────────────────────────────────────────────────────────
export const CHAPTER3_OFFICIALS: Official[] = [
  {
    id: 'yinchou',
    name: '银筹',
    title: '户部侍郎',
    role: 'hubu',
    dept: '户部',
    rarity: 2,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 88,
    maxStamina: 100,
    avatar: '🦞',
    color: '#d4ac0d',
    planning: 80,
    review: 70,
    execution: 72,
    riskControl: 75,
    engineering: 38,
    diplomacy: 60,
    strictness: 70,
    risk: 22,
    loyalty: 82,
    creativity: 38,
    discipline: 78,
    efficiency: 68,
    emperorRelation: 62,
    personality: '精于测算',
    description: '精于测算，极度反浪费，会把所有热血建议换算成成本，是户部精算核心。',
    dialogue: [
      '此项开支折算下来，根本不划算。',
      '账本不会说谎，数字才是实情。',
      '臣已测算，此方案资源消耗过高。',
      '节流永远比开源更可靠。',
    ],
    faction: 'conservative',
    busy: false,
  },
  {
    id: 'liejia',
    name: '裂甲',
    title: '兵部尚书',
    role: 'bingbu',
    dept: '兵部',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 95,
    maxStamina: 100,
    avatar: '🦞',
    color: '#d35400',
    planning: 64,
    review: 42,
    execution: 92,
    riskControl: 65,
    engineering: 55,
    diplomacy: 45,
    strictness: 62,
    risk: 70,
    loyalty: 83,
    creativity: 50,
    discipline: 75,
    efficiency: 90,
    emperorRelation: 74,
    personality: '强势、危机优先',
    description: '危机中最值得丢出去顶住的人，最不耐烦审批和限预算，是兵部主战派。',
    dialogue: [
      '陛下，先打再说，臣顶住！',
      '别废话，兵部出动！',
      '危机当前，那些审批流程能缓一缓！',
      '臣以身为盾，必保朝廷无虞。',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'zhenzhe',
    name: '震壳',
    title: '兵部侍郎',
    role: 'bingbu',
    dept: '兵部',
    rarity: 2,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 98,
    maxStamina: 100,
    avatar: '🦞',
    color: '#e67e22',
    planning: 58,
    review: 38,
    execution: 88,
    riskControl: 55,
    engineering: 50,
    diplomacy: 40,
    strictness: 52,
    risk: 75,
    loyalty: 81,
    creativity: 46,
    discipline: 72,
    efficiency: 88,
    emperorRelation: 68,
    personality: '冲锋、速战速决',
    description: '快速突击型执行官，典型第一线执行派，可在极短时间内完成突破性行动。',
    dialogue: [
      '冲！',
      '臣已就位，随时可出发！',
      '这种事交给臣，三刻钟内搞定。',
      '速度就是胜利，臣去了！',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'tielv',
    name: '铁律',
    title: '刑部侍郎',
    role: 'xingbu',
    dept: '刑部',
    rarity: 2,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 92,
    maxStamina: 100,
    avatar: '🦞',
    color: '#7f8c8d',
    planning: 70,
    review: 82,
    execution: 74,
    riskControl: 90,
    engineering: 30,
    diplomacy: 30,
    strictness: 90,
    risk: 12,
    loyalty: 88,
    creativity: 28,
    discipline: 92,
    efficiency: 68,
    emperorRelation: 60,
    personality: '严苛、执法必严',
    description: '负责把处罚真正落下去，对模糊边界和试错空间极不信任，执法必严。',
    dialogue: [
      '律令既出，则必执行，没有例外。',
      '臣已取证，依法当如此处置。',
      '规则存在即有意义，臣不接受灵活变通。',
      '刑部的事，交给臣，必然落实到位。',
    ],
    faction: 'neutral',
    busy: false,
  },
  {
    id: 'qiaosun',
    name: '巧榫',
    title: '工部侍郎',
    role: 'gongbu',
    dept: '工部',
    rarity: 2,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 90,
    maxStamina: 100,
    avatar: '🦞',
    color: '#27ae60',
    planning: 72,
    review: 44,
    execution: 80,
    riskControl: 50,
    engineering: 90,
    diplomacy: 36,
    strictness: 44,
    risk: 68,
    loyalty: 76,
    creativity: 90,
    discipline: 50,
    efficiency: 78,
    emperorRelation: 66,
    personality: '工匠、实物导向',
    description: '把点子做成实物的人，施工落地时最容易加需求、加工期，但质量一流。',
    dialogue: [
      '臣已设计好了，结构没问题。',
      '这个细节得改一改，不然撑不住。',
      '工期可能稍微延一延，但质量有保证。',
      '青机大人出主意，臣来落地。',
    ],
    faction: 'reform',
    busy: false,
  },
  {
    id: 'xingheng',
    name: '星衡',
    title: '司天监监正',
    role: 'sitiangjian',
    dept: '司天监',
    rarity: 4,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 80,
    maxStamina: 100,
    avatar: '🦞',
    color: '#3498db',
    planning: 90,
    review: 64,
    execution: 42,
    riskControl: 78,
    engineering: 68,
    diplomacy: 52,
    strictness: 64,
    risk: 40,
    loyalty: 78,
    creativity: 68,
    discipline: 65,
    efficiency: 42,
    emperorRelation: 70,
    personality: '前瞻、天时观',
    description: '看趋势、看周期、看天时，擅长做前瞻判断，但会被急行军派嫌太慢。',
    dialogue: [
      '星象所示，近日不宜行险。',
      '臣观察到一个周期性规律……',
      '此事若提前三日布局，结果将大不同。',
      '慢则慎，慎则稳，稳则久。',
    ],
    faction: 'neutral',
    busy: false,
  },
  {
    id: 'yechao',
    name: '夜潮',
    title: '锦衣卫指挥使',
    role: 'jinyiwei',
    dept: '锦衣卫',
    rarity: 4,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 88,
    maxStamina: 100,
    avatar: '🦞',
    color: '#2c3e50',
    planning: 74,
    review: 80,
    execution: 84,
    riskControl: 88,
    engineering: 40,
    diplomacy: 48,
    strictness: 86,
    risk: 55,
    loyalty: 79,
    creativity: 40,
    discipline: 85,
    efficiency: 82,
    emperorRelation: 66,
    personality: '隐秘、高效、威慑',
    description: '隐线调查、秘报追踪、带威慑，情报与密查效率高，但容易破坏信任与体面。',
    dialogue: [
      '陛下，消息已查实，请过目。',
      '锦衣卫的手段，还是不必公开为好。',
      '此人已在监视之中，随时可以提审。',
      '暗处的工作，臣做得比谁都彻底。',
    ],
    faction: 'neutral',
    busy: false,
  },
  {
    id: 'haijing',
    name: '海镜',
    title: '市舶司提举',
    role: 'shiboxi',
    dept: '市舶司',
    rarity: 3,
    level: 1,
    exp: 0,
    maxExp: 50,
    stamina: 85,
    maxStamina: 100,
    avatar: '🦞',
    color: '#00bcd4',
    planning: 76,
    review: 60,
    execution: 72,
    riskControl: 65,
    engineering: 56,
    diplomacy: 88,
    strictness: 60,
    risk: 55,
    loyalty: 77,
    creativity: 56,
    discipline: 62,
    efficiency: 70,
    emperorRelation: 74,
    personality: '精明、外务导向',
    description: '最懂贸易、番商与外部流通，对外贸易最强，但总踩在规则与机会边缘。',
    dialogue: [
      '此番商已联系妥当，可以谈了。',
      '海外市场，臣比谁都熟悉。',
      '规则是死的，机会是活的，陛下放心。',
      '这笔账，臣保证算得比户部还清楚。',
    ],
    faction: 'reform',
    busy: false,
  },
];

// ─────────────────────────────────────────────────────────────
// 自动化规则模板
// ─────────────────────────────────────────────────────────────
export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: '任务分配' | '风险管理' | '资源管理' | '通报机制';
  enabled: boolean;
  cost: number;
  unlocked: boolean;
  effect: string;
}

export const AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'auto-low-risk',
    name: '低风险任务自动审批',
    description: '风险度 ≤ 1 的普通任务，由中书省自动审批跳过门下省审议，直接进入执行。',
    icon: '⚡',
    category: '任务分配',
    enabled: false,
    cost: 0,
    unlocked: true,
    effect: '低风险任务耗时 -15%',
  },
  {
    id: 'auto-assign-intel',
    name: '情报任务自动派刑部',
    description: '所有情报类任务自动派遣冷刃（刑部尚书）主导，无需手动指派。',
    icon: '🕵️',
    category: '任务分配',
    enabled: false,
    cost: 5,
    unlocked: false,
    effect: '情报任务成功率 +8%',
  },
  {
    id: 'auto-assign-trade',
    name: '外交任务自动派礼部',
    description: '所有外交类任务自动由丹诏（礼部尚书）主导处置，提升礼仪质量。',
    icon: '📜',
    category: '任务分配',
    enabled: false,
    cost: 5,
    unlocked: false,
    effect: '外交任务威望奖励 +12%',
  },
  {
    id: 'auto-crisis-alert',
    name: '危机事件优先通报',
    description: '当危机类事件触发时，自动推送紧急通报，并置顶于任务栏顶部。',
    icon: '🚨',
    category: '风险管理',
    enabled: false,
    cost: 0,
    unlocked: true,
    effect: '危机响应时间 -20%',
  },
  {
    id: 'auto-stability-warn',
    name: '稳定度预警机制',
    description: '稳定度低于 50 时，自动发送警告通报，并建议可处理的事件选项。',
    icon: '⚠️',
    category: '风险管理',
    enabled: false,
    cost: 0,
    unlocked: true,
    effect: '稳定度危机提前预警',
  },
  {
    id: 'auto-gold-warn',
    name: '国库告急自动通报',
    description: '国库金低于 100 时，金算盘自动上报告急奏折，建议处置方案。',
    icon: '💰',
    category: '资源管理',
    enabled: false,
    cost: 0,
    unlocked: true,
    effect: '国库危机提前预警',
  },
  {
    id: 'auto-daily-summary',
    name: '每日政务摘要',
    description: '每次推进一日时，自动生成当日政务综合摘要奏折，方便复盘。',
    icon: '📋',
    category: '通报机制',
    enabled: false,
    cost: 8,
    unlocked: false,
    effect: '政务信息透明度 +100%',
  },
  {
    id: 'auto-exp-boost',
    name: '勤学奖励制度',
    description: '连续完成 3 件政务后，参与官员额外获得 +20% 经验加成。',
    icon: '📚',
    category: '资源管理',
    enabled: false,
    cost: 10,
    unlocked: false,
    effect: '连续完成奖励 EXP +20%',
  },
];