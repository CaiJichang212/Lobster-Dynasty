import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

const TABS = ['三省六部', '系统说明', '数值表', '世界观'] as const;

export function EncyclopediaModal() {
  const { showEncyclopedia, setShowEncyclopedia, officials } = useGame();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('三省六部');

  if (!showEncyclopedia) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}
        onClick={e => { if (e.target === e.currentTarget) setShowEncyclopedia(false); }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            width: 700,
            height: '85vh',
            background: 'linear-gradient(135deg, rgba(12,6,22,0.99), rgba(18,8,30,0.99))',
            border: '1px solid rgba(155,89,182,0.3)',
            boxShadow: '0 20px 80px rgba(0,0,0,0.9)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #9b59b6, transparent)', flexShrink: 0 }} />

          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(155,89,182,0.2)', flexShrink: 0 }}>
            <div className="flex items-center gap-3">
              <span style={{ fontSize: '20px' }}>📖</span>
              <h2 style={{ color: '#f5e6c8', margin: 0 }}>图鉴·太史院</h2>
            </div>
            <button
              onClick={() => setShowEncyclopedia(false)}
              className="flex items-center justify-center rounded-lg"
              style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px' }}
            >
              ✕
            </button>
          </div>

          {/* Tabs */}
          <div className="flex px-6 pt-3 gap-1" style={{ flexShrink: 0 }}>
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-1.5 rounded-lg"
                style={{
                  background: activeTab === tab ? 'rgba(155,89,182,0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${activeTab === tab ? 'rgba(155,89,182,0.4)' : 'rgba(255,255,255,0.06)'}`,
                  color: activeTab === tab ? '#9b59b6' : 'rgba(245,230,200,0.4)',
                  fontSize: '12px',
                  fontWeight: activeTab === tab ? 700 : 400,
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(155,89,182,0.3) transparent' }}>
            {activeTab === '三省六部' && (
              <div className="space-y-4">
                <div>
                  <div style={{ color: '#9b59b6', fontSize: '13px', fontWeight: 700, marginBottom: 12, letterSpacing: 1 }}>三省系统（主流程）</div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: '中书省', color: '#1abc9c', icon: '🦞', role: '规划', desc: '接收圣旨，拆解任务步骤，提供1~3套执行方案。主官：玄墨（中书令）' },
                      { name: '门下省', color: '#9b59b6', icon: '🦞', role: '审议', desc: '检查逻辑漏洞，评估风险与资源消耗，可提出修改或打回方案。主官：霜钳（侍中）' },
                      { name: '尚书省', color: '#e74c3c', icon: '🦞', role: '执行', desc: '批准后的实际执行，调度六部，汇总进度，遇异常申请追加资源。主官：赤潮（尚书左仆射）' },
                    ].map(d => (
                      <div key={d.name} className="p-3 rounded-xl" style={{ background: `${d.color}11`, border: `1px solid ${d.color}33` }}>
                        <div className="flex items-center gap-2 mb-2">
                          <span style={{ fontSize: 18 }}>{d.icon}</span>
                          <div>
                            <div style={{ color: '#f5e6c8', fontSize: '13px', fontWeight: 600 }}>{d.name}</div>
                            <div style={{ color: d.color, fontSize: '10px' }}>{d.role}</div>
                          </div>
                        </div>
                        <p style={{ color: 'rgba(245,230,200,0.55)', fontSize: '11px', margin: 0, lineHeight: 1.6 }}>{d.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ color: '#9b59b6', fontSize: '13px', fontWeight: 700, marginBottom: 12, letterSpacing: 1 }}>六部系统（专业模块）</div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: '吏部', color: '#3498db', icon: '👥', desc: '官员招募、任命、晋升、调岗。衡章（尚书）·识潮（侍郎）' },
                      { name: '户部', color: '#f0c040', icon: '💰', desc: '国库、补给、数据资源、收税、结算。金算盘（尚书）·银筹（侍郎）' },
                      { name: '礼部', color: '#9b59b6', icon: '📜', desc: '对外表达、接待、汇报包装，外交与公众形象。丹诏（尚书）·玉简（侍郎）' },
                      { name: '兵部', color: '#e74c3c', icon: '⚔️', desc: '紧急行动、探索、清障、危机应对。裂甲（尚书）·震壳（侍郎）' },
                      { name: '刑部', color: '#95a5a6', icon: '⚖️', desc: '风险控制、纪律检查、惩戒、安全事件处理。冷刃（尚书）·铁律（侍郎）' },
                      { name: '工部', color: '#2ecc71', icon: '🔧', desc: '建筑、研发、自动化工具、修复、升级。青机（尚书）·巧榫（侍郎）' },
                    ].map(d => (
                      <div key={d.name} className="p-3 rounded-lg flex items-start gap-2.5" style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${d.color}22` }}>
                        <span style={{ fontSize: 18, flexShrink: 0 }}>{d.icon}</span>
                        <div>
                          <div style={{ color: d.color, fontSize: '12px', fontWeight: 600 }}>{d.name}</div>
                          <div style={{ color: 'rgba(245,230,200,0.5)', fontSize: '11px', lineHeight: 1.5, marginTop: 2 }}>{d.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ color: '#9b59b6', fontSize: '13px', fontWeight: 700, marginBottom: 12, letterSpacing: 1 }}>暗影机构（特殊职能）</div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: '司天监', color: '#3498db', icon: '🔭', desc: '预判趋势、预警未来事件。监正：星衡' },
                      { name: '锦衣卫', color: '#2c3e50', icon: '🕵️', desc: '隐秘调查、情报收集、内部安全。指挥使：夜潮' },
                      { name: '市舶司', color: '#00bcd4', icon: '⛵', desc: '对外贸易、外部资源获取、番商接待。提举：海镜' },
                    ].map(d => (
                      <div key={d.name} className="p-3 rounded-xl" style={{ background: `${d.color}11`, border: `1px solid ${d.color}33` }}>
                        <div className="flex items-center gap-2 mb-2">
                          <span style={{ fontSize: 18 }}>{d.icon}</span>
                          <div style={{ color: '#f5e6c8', fontSize: '13px', fontWeight: 600 }}>{d.name}</div>
                        </div>
                        <p style={{ color: 'rgba(245,230,200,0.55)', fontSize: '11px', margin: 0, lineHeight: 1.6 }}>{d.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Officials */}
                <div>
                  <div style={{ color: '#9b59b6', fontSize: '13px', fontWeight: 700, marginBottom: 12, letterSpacing: 1 }}>当前在朝官员</div>
                  <div className="grid grid-cols-2 gap-3">
                    {officials.map(o => (
                      <div key={o.id} className="p-3 rounded-lg flex items-center gap-3" style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${o.color}22` }}>
                        <div className="flex items-center justify-center rounded-full" style={{ width: 40, height: 40, background: `${o.color}22`, border: `1px solid ${o.color}55`, fontSize: 20, flexShrink: 0 }}>
                          {o.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span style={{ color: '#f5e6c8', fontSize: '13px', fontWeight: 600 }}>{o.name}</span>
                            <span style={{ color: o.color, fontSize: '10px' }}>Lv{o.level}</span>
                          </div>
                          <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px' }}>{o.title} · {o.personality}</div>
                          <div className="flex gap-1 mt-1.5">
                            {[
                              { k: '策', v: o.planning },
                              { k: '审', v: o.review },
                              { k: '执', v: o.execution },
                              { k: '风', v: o.riskControl },
                            ].map(attr => (
                              <div key={attr.k} className="text-center" style={{ minWidth: 28 }}>
                                <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: '8px' }}>{attr.k}</div>
                                <div style={{ color: attr.v >= 70 ? '#2ecc71' : attr.v >= 50 ? '#f39c12' : '#95a5a6', fontSize: '11px', fontWeight: 700 }}>{attr.v}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === '系统说明' && (
              <div className="space-y-4">
                {[
                  {
                    title: '核心循环',
                    icon: '🔄',
                    content: '皇帝下旨 → 中书省拆解 → 门下省审议 → 尚书省执行 → 六部协作 → 奏折回报 → 奖励成长 → 新任务',
                  },
                  {
                    title: '任务评分系统',
                    icon: '📊',
                    content: '质量(40%) + 时效(25%) + 风险控制(20%) + 资源效率(15%) = 综合评分\n· 90-100: S级（奖励+30%）\n· 75-89: A级（高奖励）\n· 60-74: B级（标准完成）\n· 40-59: C级（奖励-20%）\n· <40: D级（奖励-50%，稳定度-5）',
                  },
                  {
                    title: '稳定度系统',
                    icon: '🏛️',
                    content: '稳定度影响事件频率、审批成本和官员忠诚度。\n低于45时进入危机状态，事件频率大幅上升。\n以下行为会降低稳定度：\n· 任务失败 (-2~-5)\n· 危机未处理 (-5~-10)\n· 国库见底 (-3/回合)\n· 官员关系恶化 (-1/次)',
                  },
                  {
                    title: '政令值系统',
                    icon: '📜',
                    content: '每日政令值：4/4，每次下旨消耗1点。\n政令值为零时无法发布新圣旨。\n紧急插队任务额外消耗1点。',
                  },
                ].map(item => (
                  <div key={item.title} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(155,89,182,0.2)' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <span style={{ fontSize: 18 }}>{item.icon}</span>
                      <span style={{ color: '#f5e6c8', fontSize: '14px', fontWeight: 600 }}>{item.title}</span>
                    </div>
                    <p style={{ color: 'rgba(245,230,200,0.65)', fontSize: '12px', margin: 0, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === '数值表' && (
              <div className="space-y-5">
                <div>
                  <div style={{ color: '#9b59b6', fontSize: '12px', fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>任务等级表</div>
                  <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: 'rgba(0,0,0,0.4)' }}>
                          {['等级', '复杂度', '风险度', '国库奖励', '威望奖励', '经验'].map(h => (
                            <th key={h} style={{ color: '#d4a017', fontSize: '11px', padding: '8px 12px', textAlign: 'left', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['普通', 1, 1, 30, 2, 10],
                          ['重要', 2, 2, 60, 5, 18],
                          ['紧急', 3, 3, 90, 8, 28],
                          ['国运级', 4, 4, 140, 15, 45],
                          ['史诗级', 5, 5, 220, 25, 70],
                        ].map(row => (
                          <tr key={String(row[0])} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            {row.map((cell, ci) => (
                              <td key={ci} style={{ color: ci === 0 ? '#f5e6c8' : 'rgba(245,230,200,0.6)', fontSize: '11px', padding: '7px 12px' }}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <div style={{ color: '#9b59b6', fontSize: '12px', fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>官员升级经验表</div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      ['1→2', 50], ['2→3', 95], ['3→4', 145],
                      ['4→5', 200], ['5→6', 260], ['6→7', 325],
                      ['7→8', 395], ['8→9', 470], ['9→10', 550],
                    ].map(([lv, exp]) => (
                      <div key={String(lv)} className="px-3 py-2 rounded-lg flex items-center justify-between" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <span style={{ color: 'rgba(245,230,200,0.5)', fontSize: '11px' }}>Lv{lv}</span>
                        <span style={{ color: '#2ecc71', fontSize: '12px', fontWeight: 600 }}>{exp} EXP</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === '世界观' && (
              <div className="space-y-4">
                {[
                  {
                    title: '龙虾王朝',
                    icon: '🦞',
                    content: '龙虾王朝坐落于\"沧海云京\"，是一个由龙虾族治理的赛博古代帝国。表面是像素宫廷，底层则是遍布机关、卷轴终端和符令网络的自动化国度。皇帝并不亲自治事，而是通过\"龙印圣旨\"调动三省六部，让王朝持续运转。',
                  },
                  {
                    title: '叙事基调',
                    icon: '🎭',
                    content: '主基调：诙谐、聪明、轻讽刺\n副基调：官场Drama、权衡、责任、效率政治\n叙事形式：事件短剧 + 奏折文本 + 角色语音气泡\n\n这里的龙虾官员们不只是执行命令的工具，他们有人格、有立场、有派系，会争功、推诿、立功，也会翻车。',
                  },
                  {
                    title: '章节规划',
                    icon: '📚',
                    content: '第一章：残局登基——教会基础循环，解锁三省，完成第一批基础政务\n\n第二章：六部初成——解锁六部，引入多部门协作与资源压力（完成3件政务解锁）\n\n第三章：朝堂风波——引入官员关系与派系系统，兵部/暗影机构入朝（完成6件政务解锁）\n\n第四章：制度改革——解锁自动化规则，高级任务和高风险事件出现\n\n第五章：王朝分流——玩家治理路线分支，多结局收束',
                  },
                  {
                    title: '五大职能派系（v2）',
                    icon: '⚖️',
                    content: '中书策划派（玄墨·墨诏）：重全局设计、制度铺排，协作加成：规划质量 +6%\n\n门下审议派（霜钳·玄鉴）：重审核、纠偏、风控，协作加成：风险事故率 -10%\n\n尚书执行派（赤潮·持纲·裂甲·震壳）：重推进、效率，协作加成：任务耗时 -8%\n\n六部治理派（衡章~巧榫共10位）：重专业职能，协作加成：专业任务成功率 +5%\n\n暗影机构派（星衡·夜潮·海镜）：不在主线中央，但强烈影响局势，协作加成：特殊事件触发率 +10%',
                  },
                ].map(item => (
                  <div key={item.title} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(155,89,182,0.15)' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <span style={{ fontSize: 20 }}>{item.icon}</span>
                      <span style={{ color: '#f5e6c8', fontSize: '14px', fontWeight: 600 }}>{item.title}</span>
                    </div>
                    <p style={{ color: 'rgba(245,230,200,0.65)', fontSize: '12px', margin: 0, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}